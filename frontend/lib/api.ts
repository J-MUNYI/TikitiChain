const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:4000";

export interface GeneratedWallet {
  address: string;
  privateKey: string;
}

export interface CheckoutStatus {
  checkoutId: string;
  status: "pending" | "success" | "failed";
  tokenId?: string;
  txHash?: string;
  failureReason?: string;
}

async function postJson<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const payload = await res.json().catch(() => null);
    throw new Error(payload?.error || "Request failed");
  }
  return res.json();
}

export function initiateMpesaCheckout(input: { eventId: number; phone: string; recipientWallet?: string }) {
  return postJson<{ checkoutId: string; message: string; generatedWallet: GeneratedWallet | null }>(
    "/api/checkout/mpesa/initiate",
    input
  );
}

export function createCardIntent(input: { eventId: number; recipientWallet?: string }) {
  return postJson<{ checkoutId: string; clientSecret: string; generatedWallet: GeneratedWallet | null }>(
    "/api/checkout/card/create-intent",
    input
  );
}

export async function getCheckoutStatus(checkoutId: string): Promise<CheckoutStatus> {
  const res = await fetch(`${API_BASE}/api/checkout/status/${checkoutId}`);
  if (!res.ok) throw new Error("Could not fetch checkout status");
  return res.json();
}
