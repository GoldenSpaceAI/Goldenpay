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
app.disable("x-powered-by");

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
  windowMs: 60000,
  limit: 150
}));

// Sandbox storage
const wallets = new Map();
const sessions = new Map();
const payments = new Map();

const MAX_BALANCE = 100000000;

const uuid = () => crypto.randomUUID();

const token = () =>
  crypto.randomBytes(32).toString("hex");

function generateDemoCard(name) {
  return {
    id: uuid(),
    number: "DEMO " + crypto.randomInt(1000, 10000)
      + " " + crypto.randomInt(1000, 10000)
      + " " + crypto.randomInt(1000, 10000),
    holder: name.toUpperCase(),
    expiry: "12/" +
      String(new Date().getFullYear() + 4).slice(-2),
    securityCode: "TEST",
    network: "GoldenPay Sandbox",
    status: "active",
    virtual: true
  };
}

function parseAmount(value) {
  const amount = Number(value);
  const cents = Math.round(amount * 100);

  if (
    !Number.isFinite(amount) ||
    cents < 1 ||
    cents > 1000000
  ) {
    return null;
  }

  return cents;
}

function walletView(wallet) {
  return {
    id: wallet.id,
    name: wallet.name,
    balance: wallet.balance / 100,
    card: wallet.card,
    cardId: wallet.card.number,
    transactions: wallet.transactions,
    currency: "DEMO USD",
    createdAt: wallet.createdAt,
    sandbox: true
  };
}

function authenticate(req, res, next) {
  const sessionToken = req.headers.authorization
    ?.replace(/^Bearer /, "");

  const walletId = sessions.get(sessionToken);
  const wallet = wallets.get(walletId);

  if (!wallet) {
    return res.status(401).json({
      error: "Invalid or expired demo session"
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

function addTransaction(wallet, details) {
  const transaction = {
    id: uuid(),
    date: new Date().toISOString(),
    currency: "DEMO USD",
    status: "completed",
    sandbox: true,
    ...details
  };

  wallet.transactions.unshift(transaction);

  // Limit temporary memory usage
  wallet.transactions =
    wallet.transactions.slice(0, 500);

  return transaction;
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

// Serve website
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

// Render health check
app.get("/health", (req, res) => {
  res.json({
    status: "online",
    service: "GoldenPay Sandbox",
    version: "2.0.0",
    realPayments: false
  });
});

// Register a new wallet
app.post("/api/wallet/create", (req, res) => {
  const name = String(req.body.name || "")
    .trim()
    .slice(0, 40);

  if (!name) {
    return res.status(400).json({
      error: "Please enter your name"
    });
  }

  const wallet = {
    id: uuid(),
    name,
    balance: 0,
    card: generateDemoCard(name),
    transactions: [],
    createdAt: new Date().toISOString()
  };

  const sessionToken = token();

  wallets.set(wallet.id, wallet);
  sessions.set(sessionToken, wallet.id);

  res.status(201).json({
    token: sessionToken,
    wallet: walletView(wallet)
  });
});

// Get current wallet
app.get("/api/wallet", authenticate, (req, res) => {
  res.json(walletView(req.wallet));
});

// Get generated virtual card
app.get("/api/card", authenticate, (req, res) => {
  res.json(req.wallet.card);
});

// Get simulated funding card
app.get("/api/topup/card", authenticate, (req, res) => {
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

// Simulated card top-up
app.post("/api/wallet/topup", authenticate,
  (req, res) => {

    const cents = parseAmount(req.body.amount);

    if (cents === null) {
      return res.status(400).json({
        error: "Enter a valid demo amount"
      });
    }

    if (
      req.body.fundingSource !==
      "goldenpay-test-funding"
    ) {
      return res.status(400).json({
        error: "Only the generated test card is supported"
      });
    }

    if (req.body.confirmed !== true) {
      return res.status(400).json({
        error: "Please confirm the simulated top-up"
      });
    }

    const wallet = req.wallet;

    if (wallet.balance + cents > MAX_BALANCE) {
      return res.status(400).json({
        error: "Maximum sandbox balance exceeded"
      });
    }

    wallet.balance += cents;

    const receipt = addTransaction(wallet, {
      type: "topup",
      amount: cents / 100,
      sender: "Sandbox Funding Card",
      description: "Simulated card top-up",
      method: "demo_card"
    });

    publishWallet(wallet);

    res.json({
      success: true,
      message: "Demo funds added successfully",
      receipt,
      wallet: walletView(wallet)
    });
});

// Create a payment terminal request
app.post("/api/payment/request", authenticate,
  async (req, res, next) => {

    try {
      const cents = parseAmount(req.body.amount);

      if (cents === null) {
        return res.status(400).json({
          error: "Invalid payment amount"
        });
      }

      const payment = {
        id: uuid(),
        merchantId: req.wallet.id,
        amount: cents,
        status: "pending",
        createdAt: Date.now(),
        expiresAt: Date.now() + 300000
      };

      const origin = process.env.PUBLIC_URL ||
        `${req.protocol}://${req.get("host")}`;

      const url = new URL("/", origin);
      url.searchParams.set("pay", payment.id);

      const paymentLink = url.toString();

      const qrCode = await QRCode.toDataURL(
        paymentLink,
        {
          width: 320,
          margin: 2,
          errorCorrectionLevel: "M"
        }
      );

      payments.set(payment.id, payment);

      res.json({
        id: payment.id,
        amount: cents / 100,
        merchant: req.wallet.name,
        status: "pending",
        paymentLink,
        payload: "GOLDENPAY-DEMO:" + payment.id,
        qrCode,
        expiresAt: payment.expiresAt,
        sandbox: true
      });

    } catch (error) {
      next(error);
    }
});

// Retrieve payment details
app.get("/api/payment/:id", authenticate,
  (req, res) => {

    const payment = payments.get(req.params.id);

    if (!payment) {
      return res.status(404).json({
        error: "Payment request not found"
      });
    }

    const merchant = wallets.get(payment.merchantId);

    res.json({
      id: payment.id,
      merchant: merchant.name,
      amount: payment.amount / 100,
      status: paymentStatus(payment),
      expiresAt: payment.expiresAt,
      ownPayment: merchant.id === req.wallet.id,
      sandbox: true
    });
});

// Confirm payment from another demo wallet
app.post("/api/payment/confirm", authenticate,
  (req, res) => {

    const payment = payments.get(
      String(req.body.paymentId || "")
    );

    const payer = req.wallet;

    if (req.body.confirmed !== true) {
      return res.status(400).json({
        error: "Payment confirmation required"
      });
    }

    if (!payment) {
      return res.status(404).json({
        error: "Payment not found"
      });
    }

    if (paymentStatus(payment) !== "pending") {
      return res.status(400).json({
        error: "Payment is " + payment.status
      });
    }

    const merchant = wallets.get(payment.merchantId);

    if (merchant.id === payer.id) {
      return res.status(400).json({
        error: "You cannot pay your own wallet"
      });
    }

    if (payer.balance < payment.amount) {
      return res.status(400).json({
        error: "Insufficient demo balance"
      });
    }

    if (
      merchant.balance + payment.amount >
      MAX_BALANCE
    ) {
      return res.status(400).json({
        error: "Recipient balance limit exceeded"
      });
    }

    // Atomic synchronous transfer
    payer.balance -= payment.amount;
    merchant.balance += payment.amount;

    payment.status = "completed";
    payment.completedAt = Date.now();

    const reference = uuid();

    const sentReceipt = addTransaction(payer, {
      reference,
      type: "sent",
      amount: payment.amount / 100,
      recipient: merchant.name,
      description: "GoldenPay demo payment"
    });

    const receivedReceipt = addTransaction(merchant, {
      reference,
      type: "received",
      amount: payment.amount / 100,
      sender: payer.name,
      description: "GoldenPay demo payment"
    });

    publishWallet(payer);
    publishWallet(merchant);

    io.to(merchant.id).emit("payment:completed", {
      paymentId: payment.id,
      receipt: receivedReceipt
    });

    res.json({
      success: true,
      receipt: sentReceipt,
      wallet: walletView(payer)
    });
});

// Cancel pending payment
app.post("/api/payment/cancel", authenticate,
  (req, res) => {

    const payment = payments.get(req.body.paymentId);

    if (
      !payment ||
      payment.merchantId !== req.wallet.id ||
      paymentStatus(payment) !== "pending"
    ) {
      return res.status(400).json({
        error: "Payment cannot be cancelled"
      });
    }

    payment.status = "cancelled";

    res.json({
      success: true
    });
});

// Transaction history
app.get("/api/transactions", authenticate,
  (req, res) => {
    res.json(req.wallet.transactions);
});

// Authenticate live connections
io.use((socket, next) => {
  const sessionToken = socket.handshake.auth?.token;
  const walletId = sessions.get(sessionToken);

  if (!walletId || !wallets.has(walletId)) {
    return next(new Error("Unauthorized"));
  }

  socket.walletId = walletId;
  next();
});

// Live wallet synchronization
io.on("connection", socket => {
  socket.join(socket.walletId);

  const wallet = wallets.get(socket.walletId);

  if (wallet) {
    socket.emit("wallet:update", walletView(wallet));
  }
});

// Clear old payment requests
setInterval(() => {
  for (const [id, payment] of payments) {
    if (Date.now() > payment.expiresAt + 3600000) {
      payments.delete(id);
    }
  }
}, 60000).unref();

// API fallback
app.use("/api", (req, res) => {
  res.status(404).json({
    error: "API endpoint not found"
  });
});

// Error handler
app.use((error, req, res, next) => {
  console.error(error.message);

  res.status(500).json({
    error: "An unexpected sandbox error occurred"
  });
});

// Start Render web service
const PORT = process.env.PORT || 3000;

server.listen(PORT, "0.0.0.0", () => {
  console.log("==============================");
  console.log("GoldenPay Sandbox v2.0");
  console.log(`Listening on port ${PORT}`);
  console.log("Virtual payments only");
  console.log("==============================");
});
