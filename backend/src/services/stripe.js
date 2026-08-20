const Stripe = require("stripe");

const stripe = Stripe(process.env.STRIPE_SECRET_KEY);

/// KES is charged directly here. If your Stripe account doesn't settle in
/// KES, switch STRIPE_CURRENCY to one it supports (e.g. "usd") and convert
/// event.priceApproxKes to that currency before calling this.
async function createPaymentIntent({ amountKes, checkoutId, eventId }) {
  return stripe.paymentIntents.create({
    amount: Math.round(amountKes * 100), // smallest currency unit
    currency: process.env.STRIPE_CURRENCY || "kes",
    metadata: { checkoutId, eventId: String(eventId) },
  });
}

function verifyWebhookSignature(rawBody, signature) {
  return stripe.webhooks.constructEvent(rawBody, signature, process.env.STRIPE_WEBHOOK_SECRET);
}

module.exports = { createPaymentIntent, verifyWebhookSignature };
