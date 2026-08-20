const express = require("express");
const { randomUUID } = require("crypto");
const router = express.Router();

const mpesa = require("../services/mpesa");
const { createPaymentIntent, verifyWebhookSignature } = require("../services/stripe");
const { mintPrepaidTicket } = require("../services/relayer");
const { generateWalletForBuyer } = require("../services/wallet");
const store = require("../services/paymentStore");
const { getEventById } = require("../data/events");

// ---------------------------------------------------------------
// M-Pesa
// ---------------------------------------------------------------

router.post("/mpesa/initiate", async (req, res) => {
  try {
    const { eventId, phone, recipientWallet } = req.body;
    const event = getEventById(Number(eventId));
    if (!event) return res.status(404).json({ error: "Event not found" });
    if (!phone) return res.status(400).json({ error: "phone is required" });

    // No wallet on hand? Generate one so a non-Web3 buyer can still walk
    // away owning a real ticket.
    const generatedWallet = recipientWallet ? null : generateWalletForBuyer();
    const recipient = recipientWallet || generatedWallet.address;

    const checkoutId = randomUUID();
    const stk = await mpesa.initiateSTKPush({
      phone,
      amount: event.priceApproxKes,
      accountReference: `TIKITI-${event.id}`,
      description: `Ticket: ${event.name}`,
    });

    store.createSession({
      checkoutId,
      eventId: event.id,
      recipientWallet: recipient,
      method: "mpesa",
      providerRef: stk.CheckoutRequestID,
      amount: event.priceApproxKes,
    });

    res.json({
      checkoutId,
      message: "STK push sent — approve it on your phone.",
      generatedWallet, // null if the caller already supplied a wallet
    });
  } catch (err) {
    console.error("mpesa/initiate failed:", err.response?.data || err.message);
    res.status(500).json({ error: "Could not initiate M-Pesa payment" });
  }
});

// Safaricom Daraja webhook. Must respond fast with 200 regardless of the
// payment outcome, or Safaricom will retry the callback.
router.post("/mpesa/callback", async (req, res) => {
  res.json({ ResultCode: 0, ResultDesc: "Accepted" });

  try {
    const stkCallback = req.body?.Body?.stkCallback;
    if (!stkCallback) return;

    const { CheckoutRequestID, ResultCode, CallbackMetadata } = stkCallback;
    const session = store.getByProviderRef(CheckoutRequestID);
    if (!session) return;

    if (ResultCode !== 0) {
      store.markFailed(session.checkoutId, "M-Pesa payment was not completed");
      return;
    }

    const items = CallbackMetadata?.Item || [];
    const receipt = items.find((i) => i.Name === "MpesaReceiptNumber")?.Value || "UNKNOWN";

    const { txHash, tokenId } = await mintPrepaidTicket({
      eventId: session.eventId,
      recipient: session.recipientWallet,
      paymentReference: `MPESA-${receipt}`,
    });

    store.markSuccess(session.checkoutId, { txHash, tokenId });
  } catch (err) {
    console.error("mpesa/callback handling failed:", err);
    // Session stays "pending" — surface this in ops monitoring in production
    // rather than silently leaving the buyer stuck.
  }
});

// ---------------------------------------------------------------
// Card (Stripe)
// ---------------------------------------------------------------

router.post("/card/create-intent", async (req, res) => {
  try {
    const { eventId, recipientWallet } = req.body;
    const event = getEventById(Number(eventId));
    if (!event) return res.status(404).json({ error: "Event not found" });

    const generatedWallet = recipientWallet ? null : generateWalletForBuyer();
    const recipient = recipientWallet || generatedWallet.address;

    const checkoutId = randomUUID();
    const intent = await createPaymentIntent({ amountKes: event.priceApproxKes, checkoutId, eventId: event.id });

    store.createSession({
      checkoutId,
      eventId: event.id,
      recipientWallet: recipient,
      method: "card",
      providerRef: intent.id,
      amount: event.priceApproxKes,
    });

    res.json({ checkoutId, clientSecret: intent.client_secret, generatedWallet });
  } catch (err) {
    console.error("card/create-intent failed:", err.message);
    res.status(500).json({ error: "Could not start card payment" });
  }
});

// Stripe webhook — server.js mounts this path with express.raw() so
// req.body is the raw buffer signature verification needs.
router.post("/stripe/webhook", async (req, res) => {
  let event;
  try {
    event = verifyWebhookSignature(req.body, req.headers["stripe-signature"]);
  } catch (err) {
    console.error("Stripe signature verification failed:", err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  res.json({ received: true });

  if (event.type !== "payment_intent.succeeded") return;

  try {
    const intent = event.data.object;
    const session = store.getByProviderRef(intent.id);
    if (!session) return;

    const { txHash, tokenId } = await mintPrepaidTicket({
      eventId: session.eventId,
      recipient: session.recipientWallet,
      paymentReference: `STRIPE-${intent.id}`,
    });

    store.markSuccess(session.checkoutId, { txHash, tokenId });
  } catch (err) {
    console.error("stripe/webhook handling failed:", err);
  }
});

// ---------------------------------------------------------------
// Shared status polling (frontend polls this after either flow)
// ---------------------------------------------------------------

router.get("/status/:checkoutId", (req, res) => {
  const session = store.getByCheckoutId(req.params.checkoutId);
  if (!session) return res.status(404).json({ error: "Checkout session not found" });
  res.json(session);
});

module.exports = router;
