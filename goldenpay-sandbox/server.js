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
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", "data:"],
      connectSrc: ["'self'"]
    }
  }
}));

app.use("/api", rateLimit({
  windowMs: 60 * 1000,
  limit: 120
}));

const wallets = new Map();
const sessions = new Map();
const requests = new Map();

const randomId = () => crypto.randomUUID();
const randomToken = () =>
  crypto.randomBytes(32).toString("hex");

function walletView(wallet) {
  return {
    id: wallet.id,
    name: wallet.name,
    cardId: wallet.cardId,
    balance: wallet.balance / 100,
    transactions: wallet.transactions,
    currency: "DEMO USD"
  };
}

function authenticate(req, res, next) {
  const token = req.headers.authorization
    ?.replace(/^Bearer /, "");

  const wallet = wallets.get(sessions.get(token));

  if (!wallet) {
    return res.status(401).json({
      error: "Invalid session"
    });
  }

  req.wallet = wallet;
  next();
}

function publishWallet(wallet) {
  io.to(wallet.id).emit(
    "wallet:update",
    walletView(wallet)
  );
}

// Website
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

// Health check
app.get("/health", (req, res) => {
  res.json({
    status: "online",
    mode: "sandbox",
    realPayments: false
  });
});

// Create a fictional wallet
app.post("/api/wallet/create", (req, res) => {
  const name = String(req.body.name || "Demo User")
    .trim()
    .slice(0, 40);

  const wallet = {
    id: randomId(),
    name,
    cardId: "DEMO-" + crypto.randomBytes(8)
      .toString("hex").toUpperCase(),
    balance: 100000,
    transactions: []
  };

  const token = randomToken();

  wallets.set(wallet.id, wallet);
  sessions.set(token, wallet.id);

  res.json({
    token,
    wallet: walletView(wallet)
  });
});

// Retrieve wallet
app.get("/api/wallet", authenticate, (req, res) => {
  res.json(walletView(req.wallet));
});

// Create a virtual payment request
app.post("/api/payment/request", authenticate,
  async (req, res) => {

    const amount = Number(req.body.amount);
    const cents = Math.round(amount * 100);

    if (!Number.isFinite(amount) ||
        cents < 1 || cents > 1000000) {
      return res.status(400).json({
        error: "Invalid demo payment amount"
      });
    }

    const payment = {
      id: randomId(),
      merchantId: req.wallet.id,
      amount: cents,
      status: "pending",
      createdAt: Date.now(),
      expiresAt: Date.now() + 300000
    };

    requests.set(payment.id, payment);

    const payload = "GOLDENPAY-DEMO:" + payment.id;
    const qrCode = await QRCode.toDataURL(payload);

    res.json({
      id: payment.id,
      amount: cents / 100,
      status: payment.status,
      payload,
      qrCode,
      expiresAt: payment.expiresAt
    });
});

// View a payment request
app.get("/api/payment/:id", authenticate,
  (req, res) => {

    const payment = requests.get(req.params.id);

    if (!payment) {
      return res.status(404).json({
        error: "Payment not found"
      });
    }

    const merchant = wallets.get(payment.merchantId);

    const status =
      payment.status === "pending" &&
      Date.now() > payment.expiresAt
        ? "expired"
        : payment.status;

    res.json({
      id: payment.id,
      merchant: merchant.name,
      amount: payment.amount / 100,
      status,
      expiresAt: payment.expiresAt
    });
});

// Confirm a fictional payment
app.post("/api/payment/confirm", authenticate,
  (req, res) => {

    const payment = requests.get(
      String(req.body.paymentId)
    );

    const payer = req.wallet;

    if (req.body.confirmed !== true) {
      return res.status(400).json({
        error: "Explicit confirmation required"
      });
    }

    if (!payment || payment.status !== "pending") {
      return res.status(400).json({
        error: "Payment unavailable"
      });
    }

    if (Date.now() > payment.expiresAt) {
      payment.status = "expired";

      return res.status(400).json({
        error: "Payment expired"
      });
    }

    const merchant = wallets.get(payment.merchantId);

    if (merchant.id === payer.id) {
      return res.status(400).json({
        error: "Cannot pay your own wallet"
      });
    }

    if (payer.balance < payment.amount) {
      return res.status(400).json({
        error: "Insufficient virtual balance"
      });
    }

    payer.balance -= payment.amount;
    merchant.balance += payment.amount;

    payment.status = "completed";

    const receipt = {
      id: randomId(),
      amount: payment.amount / 100,
      date: new Date().toISOString(),
      status: "completed",
      currency: "DEMO USD"
    };

    payer.transactions.unshift({
      ...receipt,
      type: "sent",
      recipient: merchant.name
    });

    merchant.transactions.unshift({
      ...receipt,
      type: "received",
      sender: payer.name
    });

    publishWallet(payer);
    publishWallet(merchant);

    io.to(merchant.id).emit("payment:completed", {
      paymentId: payment.id,
      receipt
    });

    res.json({
      success: true,
      receipt,
      wallet: walletView(payer)
    });
});

// Cancel a payment request
app.post("/api/payment/cancel", authenticate,
  (req, res) => {

    const payment = requests.get(req.body.paymentId);

    if (!payment ||
        payment.merchantId !== req.wallet.id ||
        payment.status !== "pending") {
      return res.status(400).json({
        error: "Cannot cancel payment"
      });
    }

    payment.status = "cancelled";

    res.json({ success: true });
});

// Authenticate real-time connections
io.use((socket, next) => {
  const token = socket.handshake.auth?.token;
  const walletId = sessions.get(token);

  if (!walletId) {
    return next(new Error("Unauthorized"));
  }

  socket.walletId = walletId;
  next();
});

io.on("connection", socket => {
  socket.join(socket.walletId);

  const wallet = wallets.get(socket.walletId);

  if (wallet) {
    socket.emit("wallet:update", walletView(wallet));
  }
});

// Remove expired payment requests
setInterval(() => {
  for (const [id, payment] of requests) {
    if (Date.now() - payment.expiresAt > 3600000) {
      requests.delete(id);
    }
  }
}, 60000).unref();

// Start Render server
const PORT = process.env.PORT || 3000;

server.listen(PORT, "0.0.0.0", () => {
  console.log(`GoldenPay Sandbox running on ${PORT}`);
  console.log("Virtual payments only");
});
