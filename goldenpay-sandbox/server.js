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
      mediaSrc: ["'self'", "data:", "blob:"]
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

const MAX_BALANCE = 100000000;
const uuid = () => crypto.randomUUID();
const now = () => new Date().toISOString();

function parseAmount(value) {
  const text = String(value ?? "");

  if (!/^\d+(\.\d{1,2})?$/.test(text)) {
    return null;
  }

  const amount = Math.round(Number(text) * 100);

  return Number.isSafeInteger(amount) &&
    amount > 0 &&
    amount <= 1000000
    ? amount
    : null;
}

function demoCard(name) {
  const digits = () =>
    crypto.randomInt(1000, 10000).toString();

  return {
    id: uuid(),
    number: `DEMO ${digits()} ${digits()} ${digits()}`,
    holder: name.toUpperCase(),
    expiry: `12/${String(new Date().getFullYear() + 4).slice(-2)}`,
    securityCode: "TEST",
    network: "GoldenPay",
    status: "active",
    virtual: true
  };
}

function walletView(wallet) {
  return {
    id: wallet.id,
    name: wallet.name,
    balance: wallet.balance / 100,
    card: wallet.card,
    cardId: wallet.card.id,
    transactions: wallet.transactions.slice(0, 100),
    currency: "DEMO USD",
    createdAt: wallet.createdAt,
    sandbox: true
  };
}

function auth(req, res, next) {
  const token = req.headers.authorization
    ?.replace(/^Bearer\s+/i, "");

  const wallet = wallets.get(sessions.get(token));

  if (!wallet) {
    return res.status(401).json({
      error: "Please register or sign in again."
    });
  }

  req.wallet = wallet;
  next();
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

function updateWallet(wallet) {
  io.to(wallet.id).emit(
    "wallet:update",
    walletView(wallet)
  );
}

function paymentStatus(payment) {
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
    return res.status(400).json({
      error: "Enter a name between 1 and 40 characters."
    });
  }

  const wallet = {
    id: uuid(),
    name,
    balance: 0,
    card: demoCard(name),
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

app.get("/api/card", auth, (req, res) => {
  res.json(req.wallet.card);
});

app.get("/api/transactions", auth, (req, res) => {
  res.json(req.wallet.transactions);
});

app.get("/api/topup/card", auth, (req, res) => {
  res.json({
    id: "goldenpay-test-funding",
    number: "DEMO 0000 0000 0001",
    holder: req.wallet.name.toUpperCase(),
    expiry: "12/99",
    securityCode: "TEST",
    network: "Sandbox Funding",
    realCard: false
  });
});

app.post("/api/wallet/topup", auth, (req, res) => {
  const amount = parseAmount(req.body.amount);
  const wallet = req.wallet;

  if (!amount) {
    return res.status(400).json({
      error: "Enter a valid demo amount."
    });
  }

  if (
    req.body.fundingSource !== "goldenpay-test-funding" ||
    req.body.confirmed !== true
  ) {
    return res.status(400).json({
      error: "Confirm the sandbox funding card."
    });
  }

  if (wallet.balance + amount > MAX_BALANCE) {
    return res.status(400).json({
      error: "Wallet limit exceeded."
    });
  }

  wallet.balance += amount;

  const tx = receipt({
    reference: uuid(),
    type: "topup",
    amount: amount / 100,
    sender: "Sandbox Funding Card",
    description: "Demo wallet funding",
    method: "demo_card"
  });

  wallet.transactions.unshift(tx);
  updateWallet(wallet);

  res.json({
    success: true,
    receipt: tx,
    wallet: walletView(wallet)
  });
});

app.post("/api/payment/request", auth, async (req, res) => {
  const amount = parseAmount(req.body.amount);

  if (!amount) {
    return res.status(400).json({
      error: "Enter a valid payment amount."
    });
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
    expiresAt: Date.now() + 300000,
    createdAt: now()
  };

  try {
    const qrCode = await QRCode.toDataURL(paymentLink, {
      width: 320,
      margin: 2
    });

    payments.set(id, payment);

    res.json({
      id,
      amount: amount / 100,
      merchant: payment.merchant,
      status: payment.status,
      paymentLink,
      payload: `GOLDENPAY-DEMO:${id}`,
      qrCode,
      expiresAt: payment.expiresAt,
      sandbox: true
    });

  } catch {
    res.status(500).json({
      error: "Could not create payment request."
    });
  }
});

app.get("/api/payment/:id", auth, (req, res) => {
  const payment = payments.get(req.params.id);

  if (!payment) {
    return res.status(404).json({
      error: "Payment not found."
    });
  }

  res.json({
    id: payment.id,
    merchant: payment.merchant,
    amount: payment.amount / 100,
    status: paymentStatus(payment),
    expiresAt: payment.expiresAt,
    ownPayment: payment.merchantId === req.wallet.id,
    sandbox: true
  });
});

app.post("/api/payment/confirm", auth, (req, res) => {
  const payment = payments.get(req.body.paymentId);
  const payer = req.wallet;

  if (!payment) {
    return res.status(404).json({
      error: "Payment not found."
    });
  }

  if (paymentStatus(payment) !== "pending") {
    return res.status(409).json({
      error: "Payment is no longer pending."
    });
  }

  if (req.body.confirmed !== true) {
    return res.status(400).json({
      error: "Payment confirmation required."
    });
  }

  const merchant = wallets.get(payment.merchantId);

  if (!merchant || merchant.id === payer.id) {
    return res.status(400).json({
      error: "You cannot pay your own wallet."
    });
  }

  if (payer.balance < payment.amount) {
    return res.status(400).json({
      error: "Insufficient demo balance."
    });
  }

  if (merchant.balance + payment.amount > MAX_BALANCE) {
    return res.status(400).json({
      error: "Recipient wallet limit exceeded."
    });
  }

  const method = ["nfc", "qr", "link"].includes(req.body.method)
    ? req.body.method
    : "link";

  // No asynchronous operations between validation and settlement.
  payment.status = "approved";
  payment.payerId = payer.id;
  payment.completedAt = now();

  payer.balance -= payment.amount;
  merchant.balance += payment.amount;

  const reference = uuid();

  const sentReceipt = receipt({
    reference,
    type: "sent",
    amount: payment.amount / 100,
    recipient: merchant.name,
    method,
    description: "Demo payment sent"
  });

  const receivedReceipt = receipt({
    reference,
    type: "received",
    amount: payment.amount / 100,
    sender: payer.name,
    method,
    description: "Demo payment received"
  });

  payer.transactions.unshift(sentReceipt);
  merchant.transactions.unshift(receivedReceipt);

  updateWallet(payer);
  updateWallet(merchant);

  const confirmation = {
    paymentId: payment.id,
    status: "approved",
    amount: payment.amount / 100,
    reference,
    currency: "DEMO USD",
    sandbox: true,
    feedback: {
      voice: "Payment successful",
      vibration: [100, 70, 180],
      sound: "approved",
      animation: "success"
    }
  };

  io.to(merchant.id).emit("payment:completed", {
    ...confirmation,
    role: "merchant",
    receipt: receivedReceipt
  });

  io.to(payer.id).emit("payment:completed", {
    ...confirmation,
    role: "payer",
    receipt: sentReceipt
  });

  res.json({
    success: true,
    ...confirmation,
    receipt: sentReceipt,
    wallet: walletView(payer)
  });
});

app.post("/api/payment/cancel", auth, (req, res) => {
  const payment = payments.get(req.body.paymentId);

  if (!payment || payment.merchantId !== req.wallet.id) {
    return res.status(404).json({
      error: "Payment not found."
    });
  }

  if (paymentStatus(payment) !== "pending") {
    return res.status(409).json({
      error: "Payment is no longer pending."
    });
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

app.get("/health", (req, res) => {
  res.json({
    status: "online",
    service: "GoldenPay Sandbox",
    version: "3.0.0",
    realPayments: false
  });
});

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

app.use((err, req, res, next) => {
  console.error(err.message);

  res.status(500).json({
    error: "Unexpected server error."
  });
});

setInterval(() => {
  for (const [id, payment] of payments) {
    paymentStatus(payment);

    if (Date.now() - payment.expiresAt > 86400000) {
      payments.delete(id);
    }
  }
}, 60000).unref();

const PORT = process.env.PORT || 3000;

server.listen(PORT, "0.0.0.0", () => {
  console.log(`GoldenPay v3.0 running on port ${PORT}`);
});
