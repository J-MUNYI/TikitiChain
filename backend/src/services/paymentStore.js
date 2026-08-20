// In-memory only — resets on server restart and won't work across multiple
// backend instances. Fine for an MVP demo; swap for Redis or a Postgres
// table (e.g. `checkout_sessions`) before running this for real.

const sessions = new Map(); // checkoutId -> session
const providerIndex = new Map(); // providerRef (CheckoutRequestID / PaymentIntent id) -> checkoutId

function createSession({ checkoutId, eventId, recipientWallet, method, providerRef, amount }) {
  const session = {
    checkoutId,
    eventId,
    recipientWallet,
    method,
    providerRef,
    amount,
    status: "pending",
    createdAt: Date.now(),
  };
  sessions.set(checkoutId, session);
  if (providerRef) providerIndex.set(providerRef, checkoutId);
  return session;
}

function getByCheckoutId(checkoutId) {
  return sessions.get(checkoutId);
}

function getByProviderRef(providerRef) {
  const checkoutId = providerIndex.get(providerRef);
  return checkoutId ? sessions.get(checkoutId) : undefined;
}

function markSuccess(checkoutId, { txHash, tokenId }) {
  const session = sessions.get(checkoutId);
  if (!session) return;
  session.status = "success";
  session.txHash = txHash;
  session.tokenId = tokenId;
}

function markFailed(checkoutId, reason) {
  const session = sessions.get(checkoutId);
  if (!session) return;
  session.status = "failed";
  session.failureReason = reason;
}

module.exports = { createSession, getByCheckoutId, getByProviderRef, markSuccess, markFailed };
