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

const wallets = new Map();
const sessions = new Map();
const payments = new Map();

const uuid = () => crypto.randomUUID();
const now = () => new Date().toISOString();
const MAX_BALANCE = 100000000;

function parseAmount(value) {
  if (!/^\d+(\.\d{1,2})?$/.test(String(value))) {
    return null;
  }

  const amount = Math.round(Number(value) * 100);

  return Number.isSafeInteger(amount) &&
    amount > 0 && amount <= 1000000
    ? amount : null;
}

function createCard(name, network = "visa") {
  const digits = () =>
    crypto.randomInt(1000, 10000).toString();

  return {
    id: uuid(),
    number: `DEMO ${digits()} ${digits()} ${digits()}`,
    holder: name.toUpperCase(),
    expiry: `12/${String(new Date().getFullYear() + 4).slice(-2)}`,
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

  // Only fictional identifiers are accepted.
  // Real payment card numbers and CVVs are rejected.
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

  const payment = {
    id,
    merchantId: req.wallet.id,
    merchant: req.wallet.name,
    amount,
    status: "pending",
    expiresAt: Date.now() + 300000
  };

  try {
    const qrCode = await QRCode.toDataURL(paymentLink, {
      width: 320,
      margin: 2
    });

    payments.set(id, payment);

    res.json({
      id,
      merchant: payment.merchant,
      amount: amount / 100,
      status: "pending",
      expiresAt: payment.expiresAt,
      paymentLink,
      payload: `GOLDENPAY-DEMO:${id}`,
      qrCode,
      sandbox: true
    });

  } catch {
    fail(res, "Could not generate QR code.", 500);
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

app.post("/api/payment/confirm", auth, (req, res) => {
  const payer = req.wallet;
  const payment = payments.get(req.body.paymentId);

  if (!payment) {
    return fail(res, "Payment not found.", 404);
  }

  if (getStatus(payment) !== "pending") {
    return fail(res, "Payment is no longer pending.", 409);
  }

  if (req.body.confirmed !== true) {
    return fail(res, "Confirmation required.");
  }

  const card = payer.cards.find(
    c => c.id === payer.activeCardId &&
      c.status === "active"
  );

  if (!card) {
    return fail(res, "Activate and select a demo card.");
  }

  const merchant = wallets.get(payment.merchantId);

  if (!merchant || merchant.id === payer.id) {
    return fail(res, "Cannot pay your own wallet.");
  }

  if (payer.balance < payment.amount) {
    return fail(res, "Insufficient demo balance.");
  }

  if (merchant.balance + payment.amount > MAX_BALANCE) {
    return fail(res, "Recipient wallet limit exceeded.");
  }

  const method = ["nfc", "qr", "link"].includes(
    req.body.method
  ) ? req.body.method : "link";

  // Atomic within this single Node.js process.
  payment.status = "approved";

  payer.balance -= payment.amount;
  merchant.balance += payment.amount;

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

  payer.transactions.unshift(sent);
  merchant.transactions.unshift(received);

  update(payer);
  update(merchant);

  const event = {
    paymentId: payment.id,
    amount: payment.amount / 100,
    status: "approved",
    reference,
    network: card.network,
    sandbox: true
  };

  io.to(payer.id).emit("payment:completed", {
    ...event,
    role: "payer",
    receipt: sent
  });

  io.to(merchant.id).emit("payment:completed", {
    ...event,
    role: "merchant",
    receipt: received
  });

  res.json({
    ...event,
    success: true,
    role: "payer",
    receipt: sent,
    wallet: walletView(payer)
  });
});

app.post("/api/payment/cancel", auth, (req, res) => {
  const payment = payments.get(req.body.paymentId);

  if (!payment || payment.merchantId !== req.wallet.id) {
    return fail(res, "Payment not found.", 404);
  }

  if (getStatus(payment) !== "pending") {
    return fail(res, "Payment is no longer pending.", 409);
  }

  payment.status = "cancelled";

  res.json({ success: true });
});

io.use((socket, next) => {
  const token = socket.handshake.auth?.token;
  const wallet = wallets.get(sessions.get(token));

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
    socket.emit("wallet:update", walletView(wallet));
  }
});

app.get("/api/transactions", auth, (req, res) => {
  res.json(req.wallet.transactions);
});

app.get("/health", (req, res) => {
  res.json({
    status: "online",
    version: "4.0.0",
    service: "GoldenPay Sandbox",
    realPayments: false
  });
});

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

app.use((err, req, res, next) => {
  console.error(err.message);
  fail(res, "Unexpected server error.", 500);
});

setInterval(() => {
  for (const [id, payment] of payments) {
    getStatus(payment);

    if (Date.now() - payment.expiresAt > 86400000) {
      payments.delete(id);
    }
  }
}, 60000).unref();

server.listen(
  process.env.PORT || 3000,
  "0.0.0.0",
  () => console.log("GoldenPay v4.0 online")
);
