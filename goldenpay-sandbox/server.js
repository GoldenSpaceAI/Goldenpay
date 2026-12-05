
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const crypto = require("crypto");
const QRCode = require("qrcode");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const path = require("path");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.set("trust proxy", 1);

app.use(express.json({ limit: "10kb" }));

app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'"],
      scriptSrcAttr: ["'unsafe-inline'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", "data:"],
      connectSrc: ["'self'"],
      mediaSrc: ["'self'", "blob:", "data:"]
    }
  }
}));

app.use(rateLimit({
  windowMs: 60000,
  limit: 150
}));

// ========================================
// GOLDENPAY SANDBOX V6
// Fictional funds only.
// No real card processing.
// No bank card information is read.
// ========================================

const wallets = new Map();
const sessions = new Map();
const payments = new Map();
const tapSessions = new Map();

const MAX_BALANCE = 100000000;
const MAX_PAYMENT = 1000000;
const PAYMENT_DURATION = 300000;
const TAP_DURATION = 60000;

const uuid = () => crypto.randomUUID();
const now = () => new Date().toISOString();

// ========================================
// HELPERS
// ========================================

function parseAmount(value) {
  if (!/^\d+(\.\d{1,2})?$/.test(String(value))) {
    return null;
  }

  const amount = Math.round(Number(value) * 100);

  if (
    !Number.isSafeInteger(amount) ||
    amount <= 0 ||
    amount > MAX_PAYMENT
  ) {
    return null;
  }

  return amount;
}

function fail(res, error, status = 400) {
  return res.status(status).json({ error });
}

function createCard(name, network = "visa") {
  const digits = () =>
    crypto.randomInt(1000, 10000).toString();

  return {
    id: uuid(),
    number: `DEMO ${digits()} ${digits()} ${digits()}`,
    holder: name.toUpperCase(),
    expiry: `12/${String(
      new Date().getFullYear() + 4
    ).slice(-2)}`,
    securityCode: "TEST",
    network,
    status: "active",
    virtual: true,
    sandbox: true,
    createdAt: now()
  };
}

function walletView(wallet) {
  return {
    id: wallet.id,
    name: wallet.name,
    balance: wallet.balance / 100,
    cards: wallet.cards,
    activeCardId: wallet.activeCardId,
    transactions: wallet.transactions.slice(0, 100),
    currency: "DEMO USD",
    sandbox: true
  };
}

function auth(req, res, next) {
  const token = req.headers.authorization
    ?.replace(/^Bearer\s+/i, "");

  const wallet = wallets.get(
    sessions.get(token)
  );

  if (!wallet) {
    return fail(
      res,
      "Wallet session expired.",
      401
    );
  }

  req.wallet = wallet;
  next();
}

function update(wallet) {
  io.to(wallet.id).emit(
    "wallet:update",
    walletView(wallet)
  );
}

function receipt(data) {
  return {
    id: uuid(),
    date: now(),
    currency: "DEMO USD",
    status: "approved",
    sandbox: true,
    ...data
  };
}

function getStatus(payment) {
  if (
    payment.status === "pending" &&
    Date.now() >= payment.expiresAt
  ) {
    payment.status = "expired";
  }

  return payment.status;
}

function getActiveCard(wallet) {
  return wallet.cards.find(
    card =>
      card.id === wallet.activeCardId &&
      card.status === "active"
  );
}

function paymentError(message, status = 400) {
  const error = new Error(message);
  error.status = status;
  return error;
}

function getTapStatus(tap) {
  if (
    tap.status === "waiting" &&
    Date.now() >= tap.expiresAt
  ) {
    tap.status = "expired";
  }

  return tap.status;
}

function tapView(tap) {
  return {
    success: true,
    tapId: tap.id,
    paymentId: tap.paymentId || null,
    amount: tap.amount / 100,
    status: getTapStatus(tap),
    expiresAt: tap.expiresAt,
    sandbox: true
  };
}

// ========================================
// CREATE WALLET
// ========================================

app.post("/api/wallet/create", (req, res) => {
  const name = String(
    req.body.name || ""
  ).trim();

  if (!name || name.length > 40) {
    return fail(res, "Enter a valid name.");
  }

  const card = createCard(name);

  const wallet = {
    id: uuid(),
    name,
    balance: 0,
    cards: [card],
    activeCardId: card.id,
    transactions: [],
    createdAt: now()
  };

  const token = crypto.randomBytes(32)
    .toString("hex");

  wallets.set(wallet.id, wallet);
  sessions.set(token, wallet.id);

  res.json({
    token,
    wallet: walletView(wallet)
  });
});

app.get("/api/wallet", auth, (req, res) => {
  res.json(walletView(req.wallet));
});

// ========================================
// VIRTUAL CARD MANAGEMENT
// ========================================

app.get("/api/cards", auth, (req, res) => {
  res.json({
    cards: req.wallet.cards,
    activeCardId: req.wallet.activeCardId
  });
});

app.post("/api/cards/create", auth, (req, res) => {
  const wallet = req.wallet;
  const network = req.body.network;

  if (!["visa", "mastercard"].includes(network)) {
    return fail(res, "Invalid demo card network.");
  }

  if (wallet.cards.length >= 10) {
    return fail(res, "Maximum 10 demo cards.");
  }

  const card = createCard(wallet.name, network);

  wallet.cards.push(card);

  if (!wallet.activeCardId) {
    wallet.activeCardId = card.id;
  }

  update(wallet);

  res.json({
    success: true,
    card,
    wallet: walletView(wallet)
  });
});

app.post("/api/cards/status", auth, (req, res) => {
  const wallet = req.wallet;

  const card = wallet.cards.find(
    c => c.id === req.body.cardId
  );

  if (!card) {
    return fail(res, "Card not found.", 404);
  }

  if (
    !["active", "inactive"].includes(
      req.body.status
    )
  ) {
    return fail(res, "Invalid card status.");
  }

  card.status = req.body.status;

  if (
    card.status === "inactive" &&
    wallet.activeCardId === card.id
  ) {
    wallet.activeCardId =
      wallet.cards.find(
        c => c.status === "active"
      )?.id || null;
  }

  if (
    card.status === "active" &&
    !wallet.activeCardId
  ) {
    wallet.activeCardId = card.id;
  }

  update(wallet);

  res.json({
    success: true,
    wallet: walletView(wallet)
  });
});

app.post("/api/cards/select", auth, (req, res) => {
  const wallet = req.wallet;

  const card = wallet.cards.find(
    c => c.id === req.body.cardId
  );

  if (!card || card.status !== "active") {
    return fail(res, "Select an active demo card.");
  }

  wallet.activeCardId = card.id;

  update(wallet);

  res.json({
    success: true,
    wallet: walletView(wallet)
  });
});

app.post("/api/cards/delete", auth, (req, res) => {
  const wallet = req.wallet;

  const card = wallet.cards.find(
    c => c.id === req.body.cardId
  );

  if (!card) {
    return fail(res, "Card not found.", 404);
  }

  wallet.cards = wallet.cards.filter(
    c => c.id !== card.id
  );

  if (wallet.activeCardId === card.id) {
    wallet.activeCardId =
      wallet.cards.find(
        c => c.status === "active"
      )?.id || null;
  }

  update(wallet);

  res.json({
    success: true,
    wallet: walletView(wallet)
  });
});

// ========================================
// DEMO TOP UP
// ========================================

app.post("/api/wallet/topup", auth, (req, res) => {
  const wallet = req.wallet;
  const amount = parseAmount(req.body.amount);

  const {
    number,
    holder,
    expiry,
    securityCode,
    network
  } = req.body.card || {};

  if (!amount) {
    return fail(res, "Enter a valid demo amount.");
  }

  if (
    !/^DEMO \d{4} \d{4} \d{4}$/.test(
      String(number || "")
    ) ||
    securityCode !== "TEST" ||
    expiry !== "12/99" ||
    !["visa", "mastercard"].includes(network) ||
    typeof holder !== "string" ||
    !holder.trim() ||
    holder.length > 40
  ) {
    return fail(
      res,
      "Use fictional DEMO card details only."
    );
  }

  if (req.body.confirmed !== true) {
    return fail(res, "Confirmation required.");
  }

  if (wallet.balance + amount > MAX_BALANCE) {
    return fail(res, "Wallet limit exceeded.");
  }

  wallet.balance += amount;

  const tx = receipt({
    reference: uuid(),
    type: "topup",
    amount: amount / 100,
    sender: "Sandbox funding",
    method: "demo_card",
    network
  });

  wallet.transactions.unshift(tx);

  update(wallet);

  res.json({
    success: true,
    receipt: tx,
    wallet: walletView(wallet)
  });
});

// ========================================
// RECEIVER PAYMENT REQUEST
// ========================================

app.post("/api/payment/request", auth, async (req, res) => {
  const amount = parseAmount(req.body.amount);

  if (!amount) {
    return fail(res, "Enter a valid amount.");
  }

  const id = uuid();

  const base = (
    process.env.PUBLIC_URL ||
    `${req.protocol}://${req.get("host")}`
  ).replace(/\/$/, "");

  const paymentLink = `${base}/?pay=${id}`;

  try {
    const qrCode = await QRCode.toDataURL(
      paymentLink,
      {
        width: 320,
        margin: 2
      }
    );

    // Only one active receive request per wallet.

    for (const payment of payments.values()) {
      if (
        payment.merchantId === req.wallet.id &&
        getStatus(payment) === "pending"
      ) {
        payment.status = "cancelled";

        io.to(req.wallet.id).emit(
          "payment:cancelled",
          { paymentId: payment.id }
        );
      }
    }

    const payment = {
      id,
      merchantId: req.wallet.id,
      merchant: req.wallet.name,
      amount,
      status: "pending",
      contactless: req.body.contactless === true,
      createdAt: Date.now(),
      expiresAt: Date.now() + PAYMENT_DURATION,
      result: null
    };

    payments.set(id, payment);

    res.json({
      id,
      merchant: payment.merchant,
      amount: amount / 100,
      status: "pending",
      expiresAt: payment.expiresAt,
      contactless: payment.contactless,
      paymentLink,
      payload: `GOLDENPAY-DEMO:${id}`,
      qrCode,
      sandbox: true
    });

  } catch (error) {
    fail(
      res,
      "Could not create payment request.",
      500
    );
  }
});

app.get("/api/payment/:id", auth, (req, res) => {
  const payment = payments.get(req.params.id);

  if (!payment) {
    return fail(res, "Payment not found.", 404);
  }

  res.json({
    id: payment.id,
    merchant: payment.merchant,
    amount: payment.amount / 100,
    status: getStatus(payment),
    expiresAt: payment.expiresAt,
    ownPayment:
      payment.merchantId === req.wallet.id,
    sandbox: true
  });
});

// ========================================
// SHARED TRANSACTION ENGINE
// ========================================

function executePayment(
  payer,
  payment,
  method,
  cardId
) {
  if (!payment) {
    throw paymentError(
      "Payment not found.",
      404
    );
  }

  if (getStatus(payment) !== "pending") {
    throw paymentError(
      "Payment no longer available.",
      409
    );
  }

  const card = payer.cards.find(
    c =>
      c.id === cardId &&
      c.status === "active"
  );

  if (!card) {
    throw paymentError(
      "Activate a demo card first."
    );
  }

  const merchant = wallets.get(
    payment.merchantId
  );

  if (!merchant || merchant.id === payer.id) {
    throw paymentError(
      "Cannot pay your own wallet."
    );
  }

  if (payer.balance < payment.amount) {
    throw paymentError(
      "Insufficient demo balance."
    );
  }

  if (
    merchant.balance + payment.amount >
    MAX_BALANCE
  ) {
    throw paymentError(
      "Receiver wallet limit exceeded."
    );
  }

  const reference = uuid();

  const sent = receipt({
    reference,
    type: "sent",
    amount: payment.amount / 100,
    recipient: merchant.name,
    method,
    network: card.network,
    cardLast4: card.number.slice(-4)
  });

  const received = receipt({
    reference,
    type: "received",
    amount: payment.amount / 100,
    sender: payer.name,
    method,
    network: card.network
  });

  // Synchronous balance changes.
  // Prevents duplicate execution in one process.

  payment.status = "approved";

  payer.balance -= payment.amount;
  merchant.balance += payment.amount;

  payer.transactions.unshift(sent);
  merchant.transactions.unshift(received);

  const event = {
    paymentId: payment.id,
    amount: payment.amount / 100,
    status: "approved",
    reference,
    network: card.network,
    method,
    sandbox: true,

    feedback: {
      screen: "green",
      sound: "success",
      vibration: 2000
    }
  };

  const payerResult = {
    ...event,
    success: true,
    role: "payer",
    receipt: sent
  };

  const merchantResult = {
    ...event,
    success: true,
    role: "merchant",
    receipt: received
  };

  payment.result = {
    payerId: payer.id,
    payerResult,
    merchantResult
  };

  update(payer);
  update(merchant);

  io.to(payer.id).emit(
    "payment:completed",
    payerResult
  );

  io.to(merchant.id).emit(
    "payment:completed",
    merchantResult
  );

  return {
    ...payerResult,
    wallet: walletView(payer)
  };
}

// ========================================
// STANDARD QR AND LINK PAYMENTS
// ========================================

app.post("/api/payment/confirm", auth, (req, res) => {
  if (req.body.confirmed !== true) {
    return fail(res, "Confirmation required.");
  }

  const payment = payments.get(
    req.body.paymentId
  );

  const method = [
    "nfc",
    "qr",
    "link"
  ].includes(req.body.method)
    ? req.body.method
    : "link";

  try {
    const result = executePayment(
      req.wallet,
      payment,
      method,
      req.wallet.activeCardId
    );

    res.json(result);

  } catch (error) {
    fail(
      res,
      error.message,
      error.status || 500
    );
  }
});

// ========================================
// AUTOMATIC AMOUNT MATCHING
// ========================================

// No pairing codes.
// No NFC tag contents.
// No real bank card information.
//
// Matching is based on fictional payment amounts.
// An NFC event cannot verify physical proximity
// or identify the other device.

function findMatchingReceivers(payerId, amount) {
  return [...payments.values()].filter(
    payment =>
      payment.merchantId !== payerId &&
      payment.contactless === true &&
      payment.amount === amount &&
      getStatus(payment) === "pending"
  );
}

// ========================================
// ACTIVATE PAYER CONTACTLESS MODE
// ========================================

app.post("/api/tap/start", auth, (req, res) => {
  const payer = req.wallet;

  const amount = parseAmount(req.body.amount);

  if (!amount) {
    return fail(res, "Enter a valid amount.");
  }

  if (req.body.confirmed !== true) {
    return fail(
      res,
      "Authorize the fictional payment first."
    );
  }

  if (payer.balance < amount) {
    return fail(res, "Insufficient demo balance.");
  }

  const card = getActiveCard(payer);

  if (!card) {
    return fail(res, "Activate a demo card first.");
  }

  const matches = findMatchingReceivers(
    payer.id,
    amount
  );

  if (!matches.length) {
    return fail(
      res,
      "No receiver waiting for this amount.",
      404
    );
  }

  if (matches.length !== 1) {
    return fail(
      res,
      "Multiple receivers match this amount. Try again.",
      409
    );
  }

  const payment = matches[0];

  // Cancel previous payer sessions.

  for (const tap of tapSessions.values()) {
    if (
      tap.payerId === payer.id &&
      getTapStatus(tap) === "waiting"
    ) {
      tap.status = "cancelled";
    }
  }

  const tap = {
    id: uuid(),
    payerId: payer.id,
    payerName: payer.name,
    cardId: card.id,
    amount,
    paymentId: payment.id,
    merchantId: payment.merchantId,
    status: "waiting",
    createdAt: Date.now(),
    expiresAt: Math.min(
      Date.now() + TAP_DURATION,
      payment.expiresAt
    ),
    result: null
  };

  tapSessions.set(tap.id, tap);

  io.to(payment.merchantId).emit(
    "tap:waiting",
    {
      paymentId: payment.id,
      amount: amount / 100,
      payer: payer.name,
      expiresAt: tap.expiresAt,
      sandbox: true
    }
  );

  res.json({
    ...tapView(tap),
    merchant: payment.merchant,
    ready: true,
    message: "Ready for NFC detection."
  });
});

// ========================================
// NFC DETECTION
// ========================================

// The frontend calls this endpoint when an
// NFC reading or readingerror event occurs.
//
// Tag data is NOT required or collected.

app.post("/api/tap/detect", auth, (req, res) => {
  const payer = req.wallet;

  const tap = tapSessions.get(
    req.body.tapId
  );

  if (!tap || tap.payerId !== payer.id) {
    return fail(
      res,
      "Invalid contactless session.",
      404
    );
  }

  // Idempotent retry.

  if (tap.status === "completed" && tap.result) {
    return res.json({
      ...tap.result,
      wallet: walletView(payer),
      alreadyCompleted: true
    });
  }

  if (getTapStatus(tap) !== "waiting") {
    return fail(
      res,
      "Contactless session expired or cancelled.",
      409
    );
  }

  const trigger = req.body.trigger;

  if (
    ![
      "reading",
      "readingerror",
      "simulation"
    ].includes(trigger)
  ) {
    return fail(res, "Invalid NFC event.");
  }

  const matches = findMatchingReceivers(
    payer.id,
    tap.amount
  );

  if (matches.length !== 1) {
    return fail(
      res,
      matches.length === 0
        ? "Receiver no longer available."
        : "Multiple matching receivers detected.",
      409
    );
  }

  const payment = matches[0];

  // Never switch to a different receiver
  // after contactless mode is authorized.

  if (
    payment.id !== tap.paymentId ||
    payment.merchantId !== tap.merchantId
  ) {
    tap.status = "cancelled";

    return fail(
      res,
      "Receiver changed. Restart contactless mode.",
      409
    );
  }

  try {
    const result = executePayment(
      payer,
      payment,
      trigger === "simulation"
        ? "simulated_tap"
        : "nfc_detection",
      tap.cardId
    );

    tap.status = "completed";
    tap.completedAt = Date.now();
    tap.trigger = trigger;

    tap.result = {
      ...result,
      trigger,
      proximityVerified: false,
      experimental: true
    };

    const completion = {
      tapId: tap.id,
      paymentId: payment.id,
      amount: tap.amount / 100,
      status: "approved",
      sandbox: true,
      feedback: {
        screen: "green",
        sound: "success",
        vibration: 2000
      }
    };

    io.to(payer.id).emit(
      "tap:completed",
      completion
    );

    io.to(payment.merchantId).emit(
      "tap:completed",
      completion
    );

    res.json(tap.result);

  } catch (error) {
    tap.status = "cancelled";

    io.to(payer.id).emit(
      "tap:failed",
      {
        tapId: tap.id,
        error: error.message
      }
    );

    fail(
      res,
      error.message,
      error.status || 500
    );
  }
});

// ========================================
// CONTACTLESS SESSION STATUS
// ========================================

app.get("/api/tap/status/:id", auth, (req, res) => {
  const tap = tapSessions.get(req.params.id);

  if (
    !tap ||
    ![
      tap.payerId,
      tap.merchantId
    ].includes(req.wallet.id)
  ) {
    return fail(
      res,
      "Contactless session not found.",
      404
    );
  }

  res.json(tapView(tap));
});

// ========================================
// CANCEL CONTACTLESS MODE
// ========================================

app.post("/api/tap/cancel", auth, (req, res) => {
  const tap = tapSessions.get(
    req.body.tapId
  );

  if (
    !tap ||
    ![
      tap.payerId,
      tap.merchantId
    ].includes(req.wallet.id)
  ) {
    return fail(
      res,
      "Contactless session not found.",
      404
    );
  }

  if (getTapStatus(tap) === "waiting") {
    tap.status = "cancelled";

    const event = {
      tapId: tap.id,
      paymentId: tap.paymentId,
      status: "cancelled"
    };

    io.to(tap.payerId).emit(
      "tap:cancelled",
      event
    );

    io.to(tap.merchantId).emit(
      "tap:cancelled",
      event
    );
  }

  res.json(tapView(tap));
});

// ========================================
// CANCEL RECEIVE REQUEST
// ========================================

app.post("/api/payment/cancel", auth, (req, res) => {
  const payment = payments.get(
    req.body.paymentId
  );

  if (
    !payment ||
    payment.merchantId !== req.wallet.id
  ) {
    return fail(
      res,
      "Payment not found.",
      404
    );
  }

  if (getStatus(payment) !== "pending") {
    return fail(
      res,
      "Payment is no longer pending.",
      409
    );
  }

  payment.status = "cancelled";

  for (const tap of tapSessions.values()) {
    if (
      tap.paymentId === payment.id &&
      getTapStatus(tap) === "waiting"
    ) {
      tap.status = "cancelled";

      io.to(tap.payerId).emit(
        "tap:cancelled",
        {
          tapId: tap.id,
          paymentId: payment.id,
          status: "cancelled"
        }
      );
    }
  }

  res.json({
    success: true
  });
});

// ========================================
// LIVE WALLET UPDATES
// ========================================

io.use((socket, next) => {
  const token = socket.handshake.auth?.token;

  const wallet = wallets.get(
    sessions.get(token)
  );

  if (!wallet) {
    return next(new Error("Unauthorized"));
  }

  socket.walletId = wallet.id;

  next();
});

io.on("connection", socket => {
  socket.join(socket.walletId);

  const wallet = wallets.get(socket.walletId);

  if (wallet) {
    socket.emit(
      "wallet:update",
      walletView(wallet)
    );
  }

  for (const tap of tapSessions.values()) {
    if (
      getTapStatus(tap) === "waiting" &&
      tap.merchantId === socket.walletId
    ) {
      socket.emit(
        "tap:waiting",
        {
          paymentId: tap.paymentId,
          payer: tap.payerName,
          amount: tap.amount / 100,
          expiresAt: tap.expiresAt,
          sandbox: true
        }
      );
    }
  }
});

// ========================================
// TRANSACTION HISTORY
// ========================================

app.get("/api/transactions", auth, (req, res) => {
  res.json(req.wallet.transactions);
});

// ========================================
// SERVER HEALTH
// ========================================

app.get("/health", (req, res) => {
  res.json({
    status: "online",
    version: "6.0.0",
    service: "GoldenPay Sandbox",
    realPayments: false,

    features: {
      virtualCards: true,
      demoTopup: true,
      automaticAmountMatching: true,
      pairingCodes: false,
      nfcDetection: true,
      nfcReadingErrorTrigger: true,
      tagContentsRequired: false,
      proximityVerification: false,
      liveWalletUpdates: true,
      greenApprovalScreen: true,
      successSound: true,
      vibrationDuration: 2000
    }
  });
});

// ========================================
// SERVE WEBSITE
// ========================================

app.get("/", (req, res) => {
  res.sendFile(
    path.join(__dirname, "index.html")
  );
});

// ========================================
// ERROR HANDLING
// ========================================

app.use((err, req, res, next) => {
  console.error(err.message);

  if (res.headersSent) {
    return next(err);
  }

  fail(
    res,
    "Unexpected server error.",
    500
  );
});

// ========================================
// AUTOMATIC CLEANUP
// ========================================

setInterval(() => {
  const time = Date.now();

  for (const [id, payment] of payments) {
    const previous = payment.status;
    const status = getStatus(payment);

    if (
      previous === "pending" &&
      status === "expired"
    ) {
      io.to(payment.merchantId).emit(
        "payment:expired",
        {
          paymentId: payment.id
        }
      );
    }

    if (
      time - payment.expiresAt > 86400000
    ) {
      payments.delete(id);
    }
  }

  for (const [id, tap] of tapSessions) {
    const previous = tap.status;
    const status = getTapStatus(tap);

    if (
      previous === "waiting" &&
      status === "expired"
    ) {
      const event = {
        tapId: tap.id,
        paymentId: tap.paymentId,
        status: "expired"
      };

      io.to(tap.payerId).emit(
        "tap:cancelled",
        event
      );

      io.to(tap.merchantId).emit(
        "tap:cancelled",
        event
      );
    }

    if (
      time - tap.expiresAt > 86400000
    ) {
      tapSessions.delete(id);
    }
  }
}, 5000).unref();

// ========================================
// START SERVER
// ========================================

server.listen(
  process.env.PORT || 3000,
  "0.0.0.0",
  () => {
    console.log(
      "GoldenPay Sandbox v6.0 online"
    );

    console.log(
      "Automatic amount matching enabled"
    );

    console.log(
      "NFC detection trigger enabled"
    );

    console.log(
      "No pairing codes required"
    );

    console.log(
      "Fictional payments only"
    );
  }
);
