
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
      scriptSrc: [
        "'self'",
        "'unsafe-inline'",
        "https://cdn.jsdelivr.net"
      ],
      scriptSrcAttr: ["'unsafe-inline'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", "data:", "blob:"],
      connectSrc: ["'self'"],
      mediaSrc: ["'self'", "blob:", "data:"],
      workerSrc: ["'self'", "blob:"]
    }
  }
}));

app.use((req, res, next) => {
  res.setHeader(
    "Permissions-Policy",
    "camera=(self), microphone=(), geolocation=()"
  );
  next();
});

app.use(rateLimit({
  windowMs: 60000,
  limit: 200
}));

// ========================================
// GOLDENPAY V8.0
// FICTIONAL PAYMENT SANDBOX
// ========================================

const wallets = new Map();
const sessions = new Map();
const payments = new Map();
const tapSessions = new Map();
const topupSessions = new Map();
const transfers = new Map();

const MAX_BALANCE = 100000000;
const MAX_PAYMENT = 1000000;
const PAYMENT_DURATION = 300000;
const TAP_DURATION = 60000;
const TOPUP_DURATION = 60000;

const uuid = () => crypto.randomUUID();
const now = () => new Date().toISOString();

const paymentLimiter = rateLimit({
  windowMs: 60000,
  limit: 30
});

const feedback = {
  screen: "green",
  sound: "success",
  vibration: 2000
};

// ========================================
// GENERAL HELPERS
// ========================================

function fail(res, error, status = 400) {
  return res.status(status).json({ error });
}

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

function baseURL(req) {
  return (
    process.env.PUBLIC_URL ||
    `${req.protocol}://${req.get("host")}`
  ).replace(/\/$/, "");
}

function paymentError(message, status = 400) {
  const error = new Error(message);
  error.status = status;
  return error;
}

function createCard(name, network = "visa") {
  const digits = () =>
    String(crypto.randomInt(1000, 10000));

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

  const wallet = wallets.get(sessions.get(token));

  if (!wallet) {
    return fail(res, "Wallet session expired.", 401);
  }

  req.wallet = wallet;
  req.token = token;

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

function getActiveCard(wallet) {
  return wallet.cards.find(
    card =>
      card.id === wallet.activeCardId &&
      card.status === "active"
  );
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

function getTapStatus(tap) {
  if (
    tap.status === "waiting" &&
    Date.now() >= tap.expiresAt
  ) {
    tap.status = "expired";
  }

  return tap.status;
}

function getTopupStatus(session) {
  if (
    session.status === "waiting" &&
    Date.now() >= session.expiresAt
  ) {
    session.status = "expired";
  }

  return session.status;
}

function tapView(tap) {
  return {
    success: true,
    tapId: tap.id,
    paymentId: tap.paymentId,
    amount: tap.amount / 100,
    status: getTapStatus(tap),
    expiresAt: tap.expiresAt,
    sandbox: true
  };
}

function topupView(session) {
  return {
    success: true,
    topupId: session.id,
    amount: session.amount / 100,
    status: getTopupStatus(session),
    expiresAt: session.expiresAt,
    sandbox: true,
    realCharge: false
  };
}

// ========================================
// WALLET REGISTRATION
// ========================================

app.post("/api/wallet/create", (req, res) => {
  const name = String(req.body.name || "").trim();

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

  const token = crypto.randomBytes(32).toString("hex");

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
// WALLET PROFILE
// ========================================

app.post("/api/wallet/profile", auth, (req, res) => {
  const name = String(req.body.name || "").trim();

  if (!name || name.length > 40) {
    return fail(res, "Enter a valid name.");
  }

  req.wallet.name = name;

  update(req.wallet);

  res.json({
    success: true,
    wallet: walletView(req.wallet)
  });
});

// ========================================
// PERSONAL WALLET QR
// ========================================

app.get("/api/wallet/qr", auth, async (req, res) => {
  const wallet = req.wallet;

  const payload =
    `GOLDENPAY-WALLET:${wallet.id}`;

  const paymentLink =
    `${baseURL(req)}/?wallet=${wallet.id}`;

  try {
    const qrCode = await QRCode.toDataURL(
      paymentLink,
      {
        width: 420,
        margin: 2,
        errorCorrectionLevel: "M"
      }
    );

    res.json({
      walletId: wallet.id,
      name: wallet.name,
      payload,
      paymentLink,
      qrCode,
      sandbox: true
    });

  } catch {
    fail(res, "Could not generate wallet QR.", 500);
  }
});

app.get(
  "/api/wallet/recipient/:id",
  auth,
  (req, res) => {

    const recipient = wallets.get(req.params.id);

    if (!recipient) {
      return fail(res, "Wallet not found.", 404);
    }

    res.json({
      id: recipient.id,
      name: recipient.name,
      ownWallet: recipient.id === req.wallet.id,
      sandbox: true
    });
  }
);

// ========================================
// VIRTUAL CARDS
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
    return fail(res, "Invalid card network.");
  }

  if (wallet.cards.length >= 10) {
    return fail(res, "Maximum 10 virtual cards.");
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

  if (!["active", "inactive"].includes(req.body.status)) {
    return fail(res, "Invalid card status.");
  }

  card.status = req.body.status;

  if (
    card.status === "inactive" &&
    wallet.activeCardId === card.id
  ) {
    wallet.activeCardId = wallet.cards.find(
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
    wallet.activeCardId = wallet.cards.find(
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
// SHARED DEMO FUNDING ENGINE
// ========================================

function creditDemoFunds(
  wallet,
  amount,
  method,
  network = "sandbox"
) {
  if (wallet.balance + amount > MAX_BALANCE) {
    throw paymentError("Wallet limit exceeded.");
  }

  wallet.balance += amount;

  const tx = receipt({
    reference: uuid(),
    type: "topup",
    amount: amount / 100,
    sender: "Sandbox funding",
    method,
    network,
    realCharge: false
  });

  wallet.transactions.unshift(tx);

  const result = {
    success: true,
    paymentId: tx.id,
    amount: amount / 100,
    reference: tx.reference,
    status: "approved",
    role: "topup",
    receipt: tx,
    wallet: walletView(wallet),
    sandbox: true,
    realCharge: false,
    feedback
  };

  update(wallet);

  return result;
}

// ========================================
// MANUAL DEMO TOPUP
// ========================================

app.post(
  "/api/wallet/topup",
  auth,
  paymentLimiter,
  (req, res) => {

    const amount = parseAmount(req.body.amount);

    const {
      number,
      holder,
      expiry,
      securityCode,
      network
    } = req.body.card || {};

    if (!amount) {
      return fail(res, "Enter a valid amount.");
    }

    if (
      !/^DEMO \d{4} \d{4} \d{4}$/.test(
        String(number || "")
      ) ||
      expiry !== "12/99" ||
      securityCode !== "TEST" ||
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

    try {
      const result = creditDemoFunds(
        req.wallet,
        amount,
        "demo_card",
        network
      );

      res.json(result);

    } catch (error) {
      fail(res, error.message, error.status || 500);
    }
  }
);

// ========================================
// NEW: CONTACTLESS TOPUP SESSION
// ========================================

app.post(
  "/api/topup/contactless/start",
  auth,
  paymentLimiter,
  (req, res) => {

    const wallet = req.wallet;

    const amount = parseAmount(req.body.amount);

    if (!amount) {
      return fail(res, "Enter a valid amount.");
    }

    if (req.body.confirmed !== true) {
      return fail(
        res,
        "Confirm fictional funding first."
      );
    }

    if (wallet.balance + amount > MAX_BALANCE) {
      return fail(res, "Wallet limit exceeded.");
    }

    // Cancel previous unfinished funding sessions.

    for (const session of topupSessions.values()) {
      if (
        session.walletId === wallet.id &&
        getTopupStatus(session) === "waiting"
      ) {
        session.status = "cancelled";

        io.to(wallet.id).emit(
          "topup:cancelled",
          {
            topupId: session.id,
            status: "cancelled"
          }
        );
      }
    }

    const session = {
      id: uuid(),
      walletId: wallet.id,
      amount,
      status: "waiting",
      createdAt: Date.now(),
      expiresAt: Date.now() + TOPUP_DURATION,
      result: null
    };

    topupSessions.set(session.id, session);

    res.json({
      ...topupView(session),
      ready: true,
      message: "Ready for demo NFC detection."
    });
  }
);

// ========================================
// NEW: COMPLETE CONTACTLESS TOPUP
// ========================================

// This endpoint issues fictional sandbox credits.
// It does not authenticate or charge a bank card.
// NFC detection is only a demonstration trigger.

app.post(
  "/api/topup/contactless/detect",
  auth,
  paymentLimiter,
  (req, res) => {

    const wallet = req.wallet;

    const session = topupSessions.get(
      req.body.topupId
    );

    if (
      !session ||
      session.walletId !== wallet.id
    ) {
      return fail(
        res,
        "Invalid funding session.",
        404
      );
    }

    // Prevent duplicate credits.

    if (
      session.status === "completed" &&
      session.result
    ) {
      return res.json({
        ...session.result,
        wallet: walletView(wallet),
        alreadyCompleted: true
      });
    }

    if (getTopupStatus(session) !== "waiting") {
      return fail(
        res,
        "Funding session expired or cancelled.",
        409
      );
    }

    const trigger = req.body.trigger;

    if (
      !["demo_tag", "simulation"].includes(trigger)
    ) {
      return fail(res, "Invalid demo funding event.");
    }

    try {
      const result = creditDemoFunds(
        wallet,
        session.amount,
        trigger === "simulation"
          ? "simulated_topup"
          : "contactless_topup"
      );

      session.status = "completed";
      session.completedAt = Date.now();

      session.result = {
        ...result,
        topupId: session.id,
        trigger,
        proximityVerified: false,
        realCharge: false,
        experimental: true
      };

      io.to(wallet.id).emit(
        "topup:completed",
        session.result
      );

      res.json(session.result);

    } catch (error) {
      session.status = "cancelled";

      fail(
        res,
        error.message,
        error.status || 500
      );
    }
  }
);

// ========================================
// NEW: CONTACTLESS TOPUP STATUS
// ========================================

app.get(
  "/api/topup/contactless/status/:id",
  auth,
  (req, res) => {

    const session = topupSessions.get(
      req.params.id
    );

    if (
      !session ||
      session.walletId !== req.wallet.id
    ) {
      return fail(
        res,
        "Funding session not found.",
        404
      );
    }

    res.json(topupView(session));
  }
);

// ========================================
// NEW: CANCEL CONTACTLESS TOPUP
// ========================================

app.post(
  "/api/topup/contactless/cancel",
  auth,
  (req, res) => {

    const session = topupSessions.get(
      req.body.topupId
    );

    if (
      !session ||
      session.walletId !== req.wallet.id
    ) {
      return fail(
        res,
        "Funding session not found.",
        404
      );
    }

    if (getTopupStatus(session) === "waiting") {
      session.status = "cancelled";

      io.to(req.wallet.id).emit(
        "topup:cancelled",
        {
          topupId: session.id,
          status: "cancelled"
        }
      );
    }

    res.json(topupView(session));
  }
);

// ========================================
// CREATE PAYMENT REQUEST
// ========================================

app.post(
  "/api/payment/request",
  auth,
  paymentLimiter,
  async (req, res) => {

    const amount = parseAmount(req.body.amount);

    if (!amount) {
      return fail(res, "Enter a valid amount.");
    }

    const id = uuid();

    const description = String(
      req.body.description || ""
    ).trim().slice(0, 120);

    const paymentLink =
      `${baseURL(req)}/?pay=${id}`;

    try {
      const qrCode = await QRCode.toDataURL(
        paymentLink,
        {
          width: 420,
          margin: 2,
          errorCorrectionLevel: "M"
        }
      );

      for (const payment of payments.values()) {
        if (
          payment.merchantId === req.wallet.id &&
          getStatus(payment) === "pending"
        ) {
          payment.status = "cancelled";

          cancelPaymentTaps(payment.id);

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
        description,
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
        description,
        status: "pending",
        expiresAt: payment.expiresAt,
        contactless: payment.contactless,
        paymentLink,
        payload: `GOLDENPAY-DEMO:${id}`,
        qrCode,
        sandbox: true
      });

    } catch {
      fail(res, "Could not create payment request.", 500);
    }
  }
);

app.get("/api/payment/:id", auth, (req, res) => {
  const payment = payments.get(req.params.id);

  if (!payment) {
    return fail(res, "Payment not found.", 404);
  }

  res.json({
    id: payment.id,
    merchant: payment.merchant,
    amount: payment.amount / 100,
    description: payment.description || "",
    status: getStatus(payment),
    expiresAt: payment.expiresAt,
    ownPayment: payment.merchantId === req.wallet.id,
    sandbox: true
  });
});

// ========================================
// QR PAYMENT RESOLUTION
// ========================================

app.post("/api/qr/resolve", auth, (req, res) => {
  const payload = String(
    req.body.payload || ""
  ).trim();

  if (!payload || payload.length > 1000) {
    return fail(res, "Invalid QR code.");
  }

  let type;
  let id;

  if (payload.startsWith("GOLDENPAY-DEMO:")) {
    type = "payment";
    id = payload.slice("GOLDENPAY-DEMO:".length);

  } else if (payload.startsWith("GOLDENPAY-WALLET:")) {
    type = "wallet";
    id = payload.slice("GOLDENPAY-WALLET:".length);

  } else {
    try {
      const url = new URL(payload);
      const expected = new URL(baseURL(req));

      if (url.origin !== expected.origin) {
        return fail(res, "Not a GoldenPay QR code.");
      }

      if (url.searchParams.has("pay")) {
        type = "payment";
        id = url.searchParams.get("pay");

      } else if (url.searchParams.has("wallet")) {
        type = "wallet";
        id = url.searchParams.get("wallet");
      }

    } catch {
      return fail(res, "Unsupported QR code.");
    }
  }

  if (
    !id ||
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
      .test(id)
  ) {
    return fail(res, "Invalid GoldenPay identifier.");
  }

  if (type === "payment") {
    const payment = payments.get(id);

    if (!payment) {
      return fail(res, "Payment not found.", 404);
    }

    if (getStatus(payment) !== "pending") {
      return fail(
        res,
        "Payment is no longer available.",
        409
      );
    }

    if (payment.merchantId === req.wallet.id) {
      return fail(res, "Cannot pay your own request.");
    }

    return res.json({
      success: true,
      type: "payment",
      id: payment.id,
      merchant: payment.merchant,
      amount: payment.amount / 100,
      description: payment.description || "",
      expiresAt: payment.expiresAt,
      sandbox: true
    });
  }

  if (type === "wallet") {
    const recipient = wallets.get(id);

    if (!recipient) {
      return fail(res, "Wallet not found.", 404);
    }

    if (recipient.id === req.wallet.id) {
      return fail(res, "Cannot pay your own wallet.");
    }

    return res.json({
      success: true,
      type: "wallet",
      walletId: recipient.id,
      merchant: recipient.name,
      amountRequired: true,
      sandbox: true
    });
  }

  fail(res, "Unsupported QR code.");
});

// ========================================
// TRANSACTION ENGINE
// ========================================

function executePayment(
  payer,
  payment,
  method,
  cardId
) {
  if (!payment) {
    throw paymentError("Payment not found.", 404);
  }

  if (
    payment.status === "approved" &&
    payment.result?.payerId === payer.id
  ) {
    return {
      ...payment.result.payerResult,
      wallet: walletView(payer),
      alreadyCompleted: true
    };
  }

  if (getStatus(payment) !== "pending") {
    throw paymentError(
      "Payment no longer available.",
      409
    );
  }

  const card = payer.cards.find(
    c => c.id === cardId && c.status === "active"
  );

  if (!card) {
    throw paymentError("Activate a demo card first.");
  }

  const merchant = wallets.get(payment.merchantId);

  if (!merchant || merchant.id === payer.id) {
    throw paymentError("Invalid recipient.");
  }

  if (payer.balance < payment.amount) {
    throw paymentError("Insufficient demo balance.");
  }

  if (merchant.balance + payment.amount > MAX_BALANCE) {
    throw paymentError("Receiver wallet limit exceeded.");
  }

  const reference = uuid();

  const sent = receipt({
    reference,
    type: "sent",
    amount: payment.amount / 100,
    recipient: merchant.name,
    description: payment.description || "",
    method,
    network: card.network,
    cardLast4: card.number.slice(-4)
  });

  const received = receipt({
    reference,
    type: "received",
    amount: payment.amount / 100,
    sender: payer.name,
    description: payment.description || "",
    method,
    network: card.network
  });

  payment.status = "approved";
  payment.completedAt = Date.now();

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
    feedback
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
// CONFIRM QR OR LINK PAYMENT
// ========================================

app.post(
  "/api/payment/confirm",
  auth,
  paymentLimiter,
  (req, res) => {

    if (req.body.confirmed !== true) {
      return fail(res, "Confirmation required.");
    }

    const payment = payments.get(
      req.body.paymentId
    );

    const method = ["qr", "link", "nfc"].includes(
      req.body.method
    ) ? req.body.method : "link";

    try {
      const result = executePayment(
        req.wallet,
        payment,
        method,
        req.wallet.activeCardId
      );

      cancelPaymentTaps(payment.id);

      res.json(result);

    } catch (error) {
      fail(res, error.message, error.status || 500);
    }
  }
);

// ========================================
// DIRECT WALLET TRANSFER
// ========================================

app.post(
  "/api/wallet/transfer",
  auth,
  paymentLimiter,
  (req, res) => {

    const payer = req.wallet;

    const recipient = wallets.get(
      req.body.walletId
    );

    const amount = parseAmount(req.body.amount);

    const requestId = String(
      req.body.requestId || ""
    ).trim();

    if (!recipient || recipient.id === payer.id) {
      return fail(res, "Invalid recipient.");
    }

    if (!amount) {
      return fail(res, "Enter a valid amount.");
    }

    if (req.body.confirmed !== true) {
      return fail(res, "Confirmation required.");
    }

    if (!/^[a-zA-Z0-9-]{16,80}$/.test(requestId)) {
      return fail(res, "Invalid transaction request ID.");
    }

    const key = `${payer.id}:${requestId}`;

    const previous = transfers.get(key);

    if (previous) {
      if (
        previous.recipientId !== recipient.id ||
        previous.amount !== amount
      ) {
        return fail(res, "Request ID already used.", 409);
      }

      return res.json({
        ...previous.result,
        wallet: walletView(payer),
        alreadyCompleted: true
      });
    }

    const payment = {
      id: uuid(),
      merchantId: recipient.id,
      merchant: recipient.name,
      amount,
      description: String(
        req.body.description || ""
      ).trim().slice(0, 120),
      status: "pending",
      contactless: false,
      createdAt: Date.now(),
      expiresAt: Date.now() + PAYMENT_DURATION,
      result: null
    };

    try {
      const result = executePayment(
        payer,
        payment,
        req.body.method === "qr"
          ? "wallet_qr"
          : "wallet_transfer",
        payer.activeCardId
      );

      payments.set(payment.id, payment);

      transfers.set(key, {
        recipientId: recipient.id,
        amount,
        result,
        createdAt: Date.now()
      });

      res.json(result);

    } catch (error) {
      fail(res, error.message, error.status || 500);
    }
  }
);

// ========================================
// CONTACTLESS DEMO PAYMENT MATCHING
// ========================================

function findMatchingReceivers(payerId, amount) {
  return [...payments.values()].filter(
    payment =>
      payment.merchantId !== payerId &&
      payment.contactless === true &&
      payment.amount === amount &&
      getStatus(payment) === "pending"
  );
}

function cancelPaymentTaps(paymentId, exceptId = null) {
  for (const tap of tapSessions.values()) {
    if (
      tap.paymentId === paymentId &&
      tap.id !== exceptId &&
      getTapStatus(tap) === "waiting"
    ) {
      tap.status = "cancelled";

      const event = {
        tapId: tap.id,
        paymentId,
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
  }
}

// ========================================
// START CONTACTLESS PAYMENT
// ========================================

app.post(
  "/api/tap/start",
  auth,
  paymentLimiter,
  (req, res) => {

    const payer = req.wallet;
    const amount = parseAmount(req.body.amount);

    if (!amount) {
      return fail(res, "Enter a valid amount.");
    }

    if (req.body.confirmed !== true) {
      return fail(res, "Authorize the fictional payment.");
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
        "Multiple receivers match this amount.",
        409
      );
    }

    const payment = matches[0];

    const occupied = [...tapSessions.values()].some(
      tap =>
        tap.paymentId === payment.id &&
        tap.payerId !== payer.id &&
        getTapStatus(tap) === "waiting"
    );

    if (occupied) {
      return fail(
        res,
        "Receiver already has a waiting payer.",
        409
      );
    }

    for (const tap of tapSessions.values()) {
      if (
        tap.payerId === payer.id &&
        getTapStatus(tap) === "waiting"
      ) {
        tap.status = "cancelled";

        io.to(tap.merchantId).emit(
          "tap:cancelled",
          {
            tapId: tap.id,
            paymentId: tap.paymentId,
            status: "cancelled"
          }
        );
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
        tapId: tap.id,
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
      message: "Ready for demo NFC detection."
    });
  }
);

// ========================================
// CONTACTLESS PAYMENT COMPLETION
// ========================================

app.post(
  "/api/tap/detect",
  auth,
  paymentLimiter,
  (req, res) => {

    const payer = req.wallet;

    const tap = tapSessions.get(req.body.tapId);

    if (!tap || tap.payerId !== payer.id) {
      return fail(res, "Invalid NFC session.", 404);
    }

    if (tap.status === "completed" && tap.result) {
      return res.json({
        ...tap.result,
        wallet: walletView(payer),
        alreadyCompleted: true
      });
    }

    if (getTapStatus(tap) !== "waiting") {
      return fail(res, "NFC session expired.", 409);
    }

    const trigger = req.body.trigger;

    if (
      !["demo_tag", "simulation"].includes(trigger)
    ) {
      return fail(
        res,
        "Use a programmed demo tag or simulation."
      );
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
        experimental: true,
        proximityVerified: false
      };

      cancelPaymentTaps(payment.id, tap.id);

      const completion = {
        tapId: tap.id,
        paymentId: payment.id,
        amount: tap.amount / 100,
        status: "approved",
        sandbox: true,
        feedback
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

      fail(res, error.message, error.status || 500);
    }
  }
);

// ========================================
// CONTACTLESS SESSION STATUS
// ========================================

app.get("/api/tap/status/:id", auth, (req, res) => {
  const tap = tapSessions.get(req.params.id);

  if (
    !tap ||
    ![tap.payerId, tap.merchantId]
      .includes(req.wallet.id)
  ) {
    return fail(res, "NFC session not found.", 404);
  }

  res.json(tapView(tap));
});

app.post("/api/tap/cancel", auth, (req, res) => {
  const tap = tapSessions.get(req.body.tapId);

  if (
    !tap ||
    ![tap.payerId, tap.merchantId]
      .includes(req.wallet.id)
  ) {
    return fail(res, "NFC session not found.", 404);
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
// CANCEL PAYMENT REQUEST
// ========================================

app.post("/api/payment/cancel", auth, (req, res) => {
  const payment = payments.get(
    req.body.paymentId
  );

  if (
    !payment ||
    payment.merchantId !== req.wallet.id
  ) {
    return fail(res, "Payment not found.", 404);
  }

  if (getStatus(payment) !== "pending") {
    return fail(
      res,
      "Payment is no longer pending.",
      409
    );
  }

  payment.status = "cancelled";

  cancelPaymentTaps(payment.id);

  io.to(req.wallet.id).emit(
    "payment:cancelled",
    {
      paymentId: payment.id
    }
  );

  res.json({ success: true });
});

// ========================================
// TRANSACTION SEARCH
// ========================================

app.get("/api/transactions", auth, (req, res) => {
  const search = String(
    req.query.search || ""
  ).trim().toLowerCase();

  const type = String(
    req.query.type || "all"
  );

  const method = String(
    req.query.method || "all"
  );

  let transactions = req.wallet.transactions;

  if (["sent", "received", "topup"].includes(type)) {
    transactions = transactions.filter(
      tx => tx.type === type
    );
  }

  if (method !== "all") {
    transactions = transactions.filter(
      tx => tx.method === method
    );
  }

  if (search) {
    transactions = transactions.filter(tx =>
      [
        tx.sender,
        tx.recipient,
        tx.description,
        tx.reference,
        tx.method,
        tx.network,
        tx.amount
      ].some(value =>
        String(value || "")
          .toLowerCase()
          .includes(search)
      )
    );
  }

  res.json(transactions.slice(0, 500));
});

// ========================================
// DETAILED RECEIPTS
// ========================================

app.get(
  "/api/transactions/:id",
  auth,
  (req, res) => {

    const tx = req.wallet.transactions.find(
      transaction =>
        transaction.id === req.params.id ||
        transaction.reference === req.params.id
    );

    if (!tx) {
      return fail(res, "Receipt not found.", 404);
    }

    res.json({
      ...tx,
      walletName: req.wallet.name,
      service: "GoldenPay Sandbox",
      disclaimer:
        "Fictional transaction. No monetary value."
    });
  }
);

// ========================================
// WALLET ANALYTICS
// ========================================

app.get("/api/wallet/stats", auth, (req, res) => {
  const wallet = req.wallet;

  let sent = 0;
  let received = 0;
  let funded = 0;
  let contactlessFunded = 0;

  const methods = {};
  const daily = {};

  for (const tx of wallet.transactions) {
    const cents = Math.round(tx.amount * 100);

    if (tx.type === "sent") sent += cents;
    if (tx.type === "received") received += cents;
    if (tx.type === "topup") funded += cents;

    if (tx.method === "contactless_topup") {
      contactlessFunded += cents;
    }

    const method = tx.method || "other";

    methods[method] = (methods[method] || 0) + 1;

    const date = tx.date.slice(0, 10);

    if (!daily[date]) {
      daily[date] = {
        date,
        sent: 0,
        received: 0,
        funded: 0
      };
    }

    if (tx.type === "sent") {
      daily[date].sent += cents;
    }

    if (tx.type === "received") {
      daily[date].received += cents;
    }

    if (tx.type === "topup") {
      daily[date].funded += cents;
    }
  }

  const chart = Object.values(daily)
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-30)
    .map(day => ({
      date: day.date,
      sent: day.sent / 100,
      received: day.received / 100,
      funded: day.funded / 100
    }));

  res.json({
    balance: wallet.balance / 100,
    totalSent: sent / 100,
    totalReceived: received / 100,
    totalFunded: funded / 100,
    contactlessFunded: contactlessFunded / 100,
    transactionCount: wallet.transactions.length,
    cardCount: wallet.cards.length,
    activeCards: wallet.cards.filter(
      card => card.status === "active"
    ).length,
    methods,
    daily: chart,
    currency: "DEMO USD",
    sandbox: true
  });
});

// ========================================
// PAYMENT REQUEST HISTORY
// ========================================

app.get("/api/wallet/requests", auth, (req, res) => {
  const requests = [...payments.values()]
    .filter(
      payment => payment.merchantId === req.wallet.id
    )
    .sort((a, b) => b.createdAt - a.createdAt)
    .slice(0, 100)
    .map(payment => ({
      id: payment.id,
      amount: payment.amount / 100,
      description: payment.description || "",
      status: getStatus(payment),
      createdAt: payment.createdAt,
      expiresAt: payment.expiresAt,
      contactless: payment.contactless
    }));

  res.json(requests);
});

// ========================================
// LIVE SOCKET CONNECTION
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
  socket.sessionToken = token;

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
          tapId: tap.id,
          paymentId: tap.paymentId,
          payer: tap.payerName,
          amount: tap.amount / 100,
          expiresAt: tap.expiresAt,
          sandbox: true
        }
      );
    }
  }

  for (const session of topupSessions.values()) {
    if (
      session.walletId === socket.walletId &&
      getTopupStatus(session) === "waiting"
    ) {
      socket.emit(
        "topup:waiting",
        topupView(session)
      );
    }
  }
});

// ========================================
// LOGOUT
// ========================================

app.post("/api/logout", auth, (req, res) => {
  for (const session of topupSessions.values()) {
    if (
      session.walletId === req.wallet.id &&
      getTopupStatus(session) === "waiting"
    ) {
      session.status = "cancelled";
    }
  }

  for (const tap of tapSessions.values()) {
    if (
      tap.payerId === req.wallet.id &&
      getTapStatus(tap) === "waiting"
    ) {
      tap.status = "cancelled";

      io.to(tap.merchantId).emit(
        "tap:cancelled",
        {
          tapId: tap.id,
          paymentId: tap.paymentId,
          status: "cancelled"
        }
      );
    }
  }

  sessions.delete(req.token);

  for (const socket of io.sockets.sockets.values()) {
    if (socket.sessionToken === req.token) {
      socket.disconnect(true);
    }
  }

  res.json({ success: true });
});

// ========================================
// HEALTH CHECK
// ========================================

app.get("/health", (req, res) => {
  res.json({
    status: "online",
    version: "8.0.0",
    service: "GoldenPay Sandbox",
    realPayments: false,

    features: {
      virtualCards: true,
      demoTopup: true,
      contactlessTopup: true,
      simulatedTopup: true,
      topupDuplicateProtection: true,
      topupSessionExpiry: 60,
      automaticAmountMatching: true,
      pairingCodes: false,
      nfcDetection: true,
      proximityVerification: false,
      qrPayments: true,
      qrResolution: true,
      personalWalletQR: true,
      directTransfers: true,
      transactionSearch: true,
      detailedReceipts: true,
      walletAnalytics: true,
      contactlessFundingAnalytics: true,
      paymentDescriptions: true,
      editableProfile: true,
      liveWalletUpdates: true,
      approvalFeedback: true,
      vibrationDuration: 2000
    },

    storage: "temporary-memory"
  });
});

// ========================================
// SERVE FRONTEND
// ========================================

app.get("/", (req, res) => {
  res.setHeader("Cache-Control", "no-store");

  res.sendFile(
    path.join(__dirname, "index.html")
  );
});

// ========================================
// ERROR HANDLER
// ========================================

app.use((err, req, res, next) => {
  console.error(err.message);

  if (res.headersSent) {
    return next(err);
  }

  fail(res, "Unexpected server error.", 500);
});

// ========================================
// AUTOMATIC SESSION CLEANUP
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
      cancelPaymentTaps(payment.id);

      io.to(payment.merchantId).emit(
        "payment:expired",
        { paymentId: payment.id }
      );
    }

    if (time - payment.expiresAt > 86400000) {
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

    if (time - tap.expiresAt > 86400000) {
      tapSessions.delete(id);
    }
  }

  for (const [id, session] of topupSessions) {
    const previous = session.status;

    const status = getTopupStatus(session);

    if (
      previous === "waiting" &&
      status === "expired"
    ) {
      io.to(session.walletId).emit(
        "topup:cancelled",
        {
          topupId: session.id,
          status: "expired"
        }
      );
    }

    if (time - session.expiresAt > 86400000) {
      topupSessions.delete(id);
    }
  }

  for (const [key, transfer] of transfers) {
    if (time - transfer.createdAt > 86400000) {
      transfers.delete(key);
    }
  }
}, 5000).unref();

// ========================================
// START GOLDENPAY V8
// ========================================

server.listen(
  process.env.PORT || 3000,
  "0.0.0.0",
  () => {
    console.log("================================");
    console.log("GoldenPay Sandbox v8.0 ONLINE");
    console.log("Contactless demo topup enabled");
    console.log("QR payment engine enabled");
    console.log("Personal wallet QR enabled");
    console.log("NFC demo payments enabled");
    console.log("Wallet transfers enabled");
    console.log("Analytics enabled");
    console.log("Duplicate topup protection enabled");
    console.log("Fictional funds only");
    console.log("================================");
  }
);
