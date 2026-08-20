require("dotenv").config();
const express = require("express");
const cors = require("cors");
const checkoutRouter = require("./src/routes/checkout");

const app = express();

// Stripe webhook signature verification needs the raw request body, so this
// route must get express.raw() BEFORE the global express.json() parser
// would otherwise consume and reformat it.
app.use("/api/checkout/stripe/webhook", express.raw({ type: "application/json" }));

app.use(cors({ origin: process.env.FRONTEND_ORIGIN || "http://localhost:3000" }));
app.use(express.json());

app.use("/api/checkout", checkoutRouter);

app.get("/health", (req, res) => res.json({ ok: true }));

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`Tikiti Chain backend listening on :${PORT}`);
});
