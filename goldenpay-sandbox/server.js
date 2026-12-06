
const tapPairs = new Map();

app.post("/api/tap/pair", auth, (req, res) => {
  const payer = req.wallet;
  const amount = parseAmount(req.body.amount);
  const payment = payments.get(req.body.paymentId);

  if (!payment || getStatus(payment) !== "pending") {
    return fail(res, "Payment unavailable.");
  }

  if (payment.merchantId === payer.id) {
    return fail(res, "Cannot pay yourself.");
  }

  if (!amount || amount !== payment.amount) {
    return fail(res, "Payment amounts must match.");
  }

  if (req.body.confirmed !== true) {
    return fail(res, "Authorization required.");
  }

  if (payer.balance < amount) {
    return fail(res, "Insufficient demo balance.");
  }

  const card = payer.cards.find(
    c => c.id === payer.activeCardId &&
    c.status === "active"
  );

  if (!card) {
    return fail(res, "Activate a demo card first.");
  }

  const pairId = uuid();

  tapPairs.set(pairId, {
    payerId: payer.id,
    paymentId: payment.id,
    amount,
    expiresAt: Math.min(
      payment.expiresAt,
      Date.now() + 60000
    )
  });

  res.json({
    success: true,
    pairId,
    merchant: payment.merchant,
    amount: amount / 100
  });
});

app.post("/api/tap/detect", auth, (req, res) => {
  const pair = tapPairs.get(req.body.pairId);

  if (!pair || pair.payerId !== req.wallet.id) {
    return fail(res, "Invalid pairing.");
  }

  if (Date.now() >= pair.expiresAt) {
    tapPairs.delete(req.body.pairId);
    return fail(res, "Pairing expired.");
  }

  const payment = payments.get(pair.paymentId);

  if (!payment || getStatus(payment) !== "pending") {
    tapPairs.delete(req.body.pairId);
    return fail(res, "Payment unavailable.");
  }

  tapPairs.delete(req.body.pairId);

  res.json({
    success: true,
    paymentId: pair.paymentId,
    amount: pair.amount / 100
  });
});

setInterval(() => {
  for (const [id, pair] of tapPairs) {
    if (Date.now() >= pair.expiresAt) {
      tapPairs.delete(id);
    }
  }
}, 30000).unref();
