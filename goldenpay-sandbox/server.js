   25270 outputs/server.js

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
app.use(express.json({ limit: "3mb" }));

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

// GOLDENPAY SANDBOX
// All balances and cards are fictional.
// No real payment networks are connected.

const wallets = new Map();
const sessions = new Map();
const payments = new Map();
const tapPairs = new Map();
const goldenoTransfers = new Map();

const uuid = () => crypto.randomUUID();
const now = () => new Date().toISOString();

const MAX_BALANCE = 100000000;
const MAX_PAYMENT = 1000000;
const PAYMENT_DURATION = 300000;
const TAP_DURATION = 60000;

// ================================
// HELPERS
// ================================

function parseAmount(value) {
  if (!/^\d+(\.\d{1,2})?$/.test(String(value))) {
    return null;
  }

  const amount = Math.round(Number(value) * 100);

  return Number.isSafeInteger(amount) &&
    amount > 0 &&
    amount <= MAX_PAYMENT
    ? amount
    : null;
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

  const wallet = wallets.get(sessions.get(token));

  if (!wallet) {
    return res.status(401).json({
      error: "Wallet session expired."
    });
  }

  req.wallet = wallet;
  next();
}

function fail(res, error, status = 400) {
  return res.status(status).json({ error });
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

function generatePairingCode() {
  let code;

  do {
    code = crypto.randomInt(
      100000, 1000000
    ).toString();
  } while (
    [...payments.values()].some(
      payment =>
        payment.pairingCode === code &&
        getStatus(payment) === "pending"
    )
  );

  return code;
}

function paymentError(message, status = 400) {
  const error = new Error(message);
  error.status = status;
  return error;
}

// ================================
// WALLET REGISTRATION
// ================================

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

// ================================
// VIRTUAL CARDS
// ================================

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

  if (!["active", "inactive"].includes(req.body.status)) {
    return fail(res, "Invalid card status.");
  }

  card.status = req.body.status;

  if (
    card.status === "inactive" &&
    wallet.activeCardId === card.id
  ) {
    wallet.activeCardId =
      wallet.cards.find(c => c.status === "active")?.id
      || null;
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
      wallet.cards.find(c => c.status === "active")?.id
      || null;
  }

  update(wallet);

  res.json({
    success: true,
    wallet: walletView(wallet)
  });
});

// ================================
// ADD FICTIONAL MONEY
// ================================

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

// ================================
// PAYMENT REQUESTS
// ================================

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
    const qrCode = await QRCode.toDataURL(paymentLink, {
      width: 320,
      margin: 2
    });

    const pairingCode = generatePairingCode();

    const payment = {
      id,
      merchantId: req.wallet.id,
      merchant: req.wallet.name,
      amount,
      pairingCode,
      status: "pending",
      expiresAt: Date.now() + PAYMENT_DURATION,
      tapPairId: null,
      result: null
    };

    payments.set(id, payment);

    res.json({
      id,
      merchant: payment.merchant,
      amount: amount / 100,
      pairingCode,
      status: "pending",
      expiresAt: payment.expiresAt,
      paymentLink,
      payload: `GOLDENPAY-DEMO:${id}`,
      qrCode,
      sandbox: true
    });

  } catch {
    fail(res, "Could not generate payment request.", 500);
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
    ownPayment: payment.merchantId === req.wallet.id,
    sandbox: true
  });
});

// ================================
// SHARED PAYMENT ENGINE
// ================================

function executePayment(
  payer,
  payment,
  method,
  authorizedCardId
) {
  if (!payment) {
    throw paymentError("Payment not found.", 404);
  }

  if (getStatus(payment) !== "pending") {
    throw paymentError(
      "Payment is no longer pending.",
      409
    );
  }

  const card = payer.cards.find(
    c =>
      c.id === authorizedCardId &&
      c.status === "active"
  );

  if (!card) {
    throw paymentError(
      "Activate and select a demo card."
    );
  }

  const merchant = wallets.get(payment.merchantId);

  if (!merchant || merchant.id === payer.id) {
    throw paymentError("Cannot pay your own wallet.");
  }

  if (payer.balance < payment.amount) {
    throw paymentError("Insufficient demo balance.");
  }

  if (merchant.balance + payment.amount > MAX_BALANCE) {
    throw paymentError("Recipient wallet limit exceeded.");
  }

  // Synchronous transaction prevents duplicate payments
  // within this single Node.js server process.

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
    sandbox: true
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

  if (payment.tapPairId) {
    const pair = tapPairs.get(payment.tapPairId);

    if (pair && pair.status === "armed") {
      pair.status =
        pair.payerId === payer.id &&
        method === "nfc_trigger"
          ? "completed"
          : "cancelled";
    }
  }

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

// ================================
// STANDARD QR / LINK / NFC PAYMENTS
// ================================

app.post("/api/payment/confirm", auth, (req, res) => {
  const payer = req.wallet;
  const payment = payments.get(req.body.paymentId);

  if (req.body.confirmed !== true) {
    return fail(res, "Confirmation required.");
  }

  if (!payment) {
    return fail(res, "Payment not found.", 404);
  }

  const pair = tapPairs.get(payment.tapPairId);

  if (
    pair &&
    pair.status === "armed" &&
    Date.now() < pair.expiresAt
  ) {
    return fail(
      res,
      "Cancel the active tap authorization first.",
      409
    );
  }

  const method = ["nfc", "qr", "link"].includes(
    req.body.method
  ) ? req.body.method : "link";

  try {
    const result = executePayment(
      payer,
      payment,
      method,
      payer.activeCardId
    );

    res.json(result);

  } catch (error) {
    fail(res, error.message, error.status || 500);
  }
});

// ================================
// GOLDENPAY TAP V5
// ================================

// NFC detection is only a trigger.
// It does not identify the other phone.
// Both wallets must be paired beforehand.

const tapLimiter = rateLimit({
  windowMs: 60000,
  limit: 20
});

function findTapPayment(body) {
  if (body.paymentId) {
    return payments.get(body.paymentId);
  }

  const code = String(
    body.pairingCode || body.code || ""
  ).trim();

  if (!/^\d{6}$/.test(code)) {
    return null;
  }

  return [...payments.values()].find(
    payment =>
      payment.pairingCode === code &&
      getStatus(payment) === "pending"
  );
}

function getPairStatus(pair) {
  if (
    pair.status === "armed" &&
    Date.now() >= pair.expiresAt
  ) {
    pair.status = "expired";
  }

  const payment = payments.get(pair.paymentId);

  if (
    pair.status === "armed" &&
    (!payment || getStatus(payment) !== "pending")
  ) {
    pair.status = "cancelled";
  }

  return pair.status;
}

function pairView(pair) {
  const payment = payments.get(pair.paymentId);

  return {
    success: true,
    pairId: pair.id,
    paymentId: pair.paymentId,
    payer: pair.payerName,
    merchant: payment?.merchant || "Receiver",
    amount: pair.amount / 100,
    status: getPairStatus(pair),
    expiresAt: pair.expiresAt,
    sandbox: true
  };
}

function notifyPair(pair, eventName) {
  const data = pairView(pair);

  io.to(pair.payerId).emit(eventName, data);
  io.to(pair.merchantId).emit(eventName, data);
}

// Look up receiver before authorizing.

app.post("/api/tap/lookup", auth, tapLimiter, (req, res) => {
  const payment = findTapPayment(req.body);

  if (!payment || getStatus(payment) !== "pending") {
    return fail(res, "Payment request not found.", 404);
  }

  if (payment.merchantId === req.wallet.id) {
    return fail(res, "Cannot pay your own wallet.");
  }

  res.json({
    id: payment.id,
    merchant: payment.merchant,
    amount: payment.amount / 100,
    expiresAt: payment.expiresAt,
    sandbox: true
  });
});

// Pair the payer and receiver.
// Both entered amounts must match exactly.

app.post("/api/tap/pair", auth, tapLimiter, (req, res) => {
  const payer = req.wallet;
  const amount = parseAmount(req.body.amount);
  const payment = findTapPayment(req.body);

  if (!payment || getStatus(payment) !== "pending") {
    return fail(res, "Payment request unavailable.", 404);
  }

  if (payment.merchantId === payer.id) {
    return fail(res, "Cannot pay your own wallet.");
  }

  if (!amount || amount !== payment.amount) {
    return fail(
      res,
      "The payer and receiver amounts must match."
    );
  }

  if (req.body.confirmed !== true) {
    return fail(res, "Payment authorization required.");
  }

  if (payer.balance < amount) {
    return fail(res, "Insufficient demo balance.");
  }

  const card = getActiveCard(payer);

  if (!card) {
    return fail(res, "Activate a demo card first.");
  }

  const merchant = wallets.get(payment.merchantId);

  if (!merchant) {
    return fail(res, "Receiver unavailable.", 404);
  }

  if (merchant.balance + amount > MAX_BALANCE) {
    return fail(res, "Receiver wallet limit exceeded.");
  }

  const existing = tapPairs.get(payment.tapPairId);

  if (existing && getPairStatus(existing) === "armed") {
    if (existing.payerId === payer.id) {
      return res.json(pairView(existing));
    }

    return fail(
      res,
      "Receiver already paired with another wallet.",
      409
    );
  }

  // Cancel older armed authorizations for this payer.

  for (const pair of tapPairs.values()) {
    if (
      pair.payerId === payer.id &&
      getPairStatus(pair) === "armed"
    ) {
      pair.status = "cancelled";
      notifyPair(pair, "tap:cancelled");
    }
  }

  const pair = {
    id: uuid(),
    payerId: payer.id,
    payerName: payer.name,
    merchantId: merchant.id,
    paymentId: payment.id,
    cardId: card.id,
    amount,
    status: "armed",
    createdAt: Date.now(),
    expiresAt: Math.min(
      payment.expiresAt,
      Date.now() + TAP_DURATION
    )
  };

  tapPairs.set(pair.id, pair);
  payment.tapPairId = pair.id;

  notifyPair(pair, "tap:paired");

  res.json(pairView(pair));
});

// Get pairing status.

app.get("/api/tap/status/:id", auth, (req, res) => {
  const pair = tapPairs.get(req.params.id);

  if (
    !pair ||
    ![pair.payerId, pair.merchantId].includes(req.wallet.id)
  ) {
    return fail(res, "Pairing not found.", 404);
  }

  res.json(pairView(pair));
});

// Cancel an authorized tap payment.

app.post("/api/tap/cancel", auth, (req, res) => {
  const pair = tapPairs.get(req.body.pairId);

  if (
    !pair ||
    ![pair.payerId, pair.merchantId].includes(req.wallet.id)
  ) {
    return fail(res, "Pairing not found.", 404);
  }

  if (getPairStatus(pair) === "armed") {
    pair.status = "cancelled";
    notifyPair(pair, "tap:cancelled");
  }

  res.json(pairView(pair));
});

// ================================
// NFC DETECTION TRIGGER
// ================================

// The frontend calls this endpoint after:
// 1. NFC reading event
// 2. NFC readingerror event
// 3. Explicit simulated tap fallback
//
// Only previously authorized fictional transfers
// can be executed.

app.post("/api/tap/detect", auth, (req, res) => {
  const payer = req.wallet;
  const pair = tapPairs.get(req.body.pairId);

  if (!pair || pair.payerId !== payer.id) {
    return fail(res, "Invalid payment pairing.", 404);
  }

  const payment = payments.get(pair.paymentId);

  if (!payment) {
    return fail(res, "Payment request unavailable.", 404);
  }

  // Safe retry if the original response was interrupted.

  if (
    pair.status === "completed" &&
    payment.result?.payerId === payer.id
  ) {
    return res.json({
      ...payment.result.payerResult,
      wallet: walletView(payer),
      alreadyCompleted: true
    });
  }

  if (getPairStatus(pair) !== "armed") {
    return fail(
      res,
      "Authorization expired or cancelled.",
      409
    );
  }

  if (payment.tapPairId !== pair.id) {
    return fail(res, "Pairing no longer active.", 409);
  }

  if (pair.amount !== payment.amount) {
    return fail(res, "Payment amount mismatch.");
  }

  const trigger = req.body.trigger;

  if (![
    "reading",
    "readingerror",
    "simulation"
  ].includes(trigger)) {
    return fail(res, "Invalid demo payment trigger.");
  }

  try {
    const result = executePayment(
      payer,
      payment,
      "nfc_trigger",
      pair.cardId
    );

    pair.status = "completed";
    pair.trigger = trigger;
    pair.completedAt = Date.now();

    notifyPair(pair, "tap:completed");

    res.json({
      ...result,
      trigger,
      experimental: true,
      proximityVerified: false
    });

  } catch (error) {
    pair.status = "cancelled";

    notifyPair(pair, "tap:cancelled");

    fail(
      res,
      error.message,
      error.status || 500
    );
  }
});

// ================================
// CANCEL PAYMENT REQUEST
// ================================

app.post("/api/payment/cancel", auth, (req, res) => {
  const payment = payments.get(req.body.paymentId);

  if (!payment || payment.merchantId !== req.wallet.id) {
    return fail(res, "Payment not found.", 404);
  }

  if (getStatus(payment) !== "pending") {
    return fail(res, "Payment is no longer pending.", 409);
  }

  payment.status = "cancelled";

  const pair = tapPairs.get(payment.tapPairId);

  if (pair && pair.status === "armed") {
    pair.status = "cancelled";
    notifyPair(pair, "tap:cancelled");
  }

  res.json({
    success: true
  });
});

// ================================
// LIVE SOCKET CONNECTION
// ================================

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

  for (const pair of tapPairs.values()) {
    if (
      getPairStatus(pair) === "armed" &&
      [
        pair.payerId,
        pair.merchantId
      ].includes(socket.walletId)
    ) {
      socket.emit(
        "tap:paired",
        pairView(pair)
      );
    }
  }
});

// ================================
// TRANSACTION HISTORY
// ================================

app.get("/api/transactions", auth, (req, res) => {
  res.json(req.wallet.transactions);
});

// ================================
// SERVER HEALTH
// ================================

app.get("/health", (req, res) => {
  res.json({
    status: "online",
    version: "5.0.0",
    service: "GoldenPay Sandbox",
    realPayments: false,
    experimentalNFC: true,
    features: {
      virtualCards: true,
      demoTopup: true,
      qrPayments: true,
      paymentLinks: true,
      tapPairing: true,
      nfcDetectionTrigger: true,
      liveWalletUpdates: true
    }
  });
});

// ================================
// FRONTEND
// ================================

// GoldenoSend network relay. Audio is presentation only; the message
// travels through this authenticated HTTPS service and is delivered once.
app.post("/api/goldenosend/send", (req, res) => {
  const code = String(req.body.code || "").replace(/\D/g, "").slice(0, 3);
  const payload = req.body.payload;
  if (!/^\d{3}$/.test(code) || typeof payload !== "object" ||
      typeof payload.type !== "string" || typeof payload.data !== "string") {
    return fail(res, "Invalid GoldenoSend transfer.", 400);
  }
  if (payload.data.length > 2000000) {
    return fail(res, "Transfer is too large.", 413);
  }
  goldenoTransfers.set(code, { payload, createdAt: Date.now(), claimed: false });
  res.json({ success: true, status: "delivered-to-server" });
});

app.get("/api/goldenosend/receive/:code", (req, res) => {
  const code = String(req.params.code || "");
  const transfer = goldenoTransfers.get(code);
  if (!transfer || transfer.claimed) return res.json({ ready: false });
  transfer.claimed = true;
  res.json({ ready: true, payload: transfer.payload });
  setTimeout(() => goldenoTransfers.delete(code), 1000).unref();
});

app.get("/", (req, res) => {
  res.sendFile(
    path.join(__dirname, "index.html")
  );
});

// ================================
// ERROR HANDLING
// ================================

app.use((err, req, res, next) => {
  console.error(err.message);

  if (res.headersSent) {
    return next(err);
  }

  fail(res, "Unexpected server error.", 500);
});

// ================================
// AUTOMATIC CLEANUP
// ================================

setInterval(() => {
  for (const [id, payment] of payments) {
    getStatus(payment);

    if (
      Date.now() - payment.expiresAt > 86400000
    ) {
      payments.delete(id);
    }
  }

  for (const [id, pair] of tapPairs) {
    const previous = pair.status;
    const current = getPairStatus(pair);

    if (
      previous === "armed" &&
      current !== "armed"
    ) {
      notifyPair(pair, "tap:cancelled");
    }

    if (
      Date.now() - pair.expiresAt > 86400000
    ) {
      tapPairs.delete(id);
    }
  }
}, 5000).unref();

// ================================
// START GOLDENPAY
// ================================

server.listen(
  process.env.PORT || 3000,
  "0.0.0.0",
  () => {
    console.log(
      "GoldenPay Sandbox v5.0 online"
    );

    console.log(
      "Experimental NFC trigger enabled"
    );

    console.log(
      "Fictional payments only"
    );
  }
);
