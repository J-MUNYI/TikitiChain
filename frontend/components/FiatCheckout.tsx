"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Loader2, CheckCircle2, XCircle, Smartphone, CreditCard, Download } from "lucide-react";
import { Elements, CardElement, useStripe, useElements } from "@stripe/react-stripe-js";
import type { TikitiEvent } from "@/lib/mockData";
import { initiateMpesaCheckout, createCardIntent, getCheckoutStatus, type CheckoutStatus, type GeneratedWallet } from "@/lib/api";
import { stripePromise } from "@/lib/stripe";

type Step = "form" | "polling" | "success" | "failed";

export function FiatCheckout({ event, onBack }: { event: TikitiEvent; onBack: () => void }) {
  const [method, setMethod] = useState<"mpesa" | "card">("mpesa");

  return (
    <div>
      <button onClick={onBack} className="focus-ring flex items-center gap-1.5 text-sm text-ink-muted hover:text-ink">
        <ArrowLeft size={16} /> Back
      </button>

      <div className="mt-4 flex gap-2">
        <MethodTab active={method === "mpesa"} onClick={() => setMethod("mpesa")} icon={<Smartphone size={15} />} label="M-Pesa" />
        <MethodTab active={method === "card"} onClick={() => setMethod("card")} icon={<CreditCard size={15} />} label="Card" />
      </div>

      <p className="mt-3 text-xs text-ink-muted">
        Ticket price: <span className="font-mono text-ink">KES {event.priceApproxKes.toLocaleString()}</span>
      </p>

      {method === "mpesa" ? (
        <MpesaForm event={event} />
      ) : (
        <Elements stripe={stripePromise}>
          <CardForm event={event} />
        </Elements>
      )}
    </div>
  );
}

function MethodTab({
  active,
  onClick,
  icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <button
      onClick={onClick}
      className={`focus-ring flex min-h-[40px] items-center gap-1.5 rounded-lg border px-3.5 py-2 text-sm font-medium transition-colors ${
        active ? "border-accent bg-accent text-white" : "border-border bg-surface text-ink-muted hover:text-ink"
      }`}
    >
      {icon}
      {label}
    </button>
  );
}

function useCheckoutPolling(checkoutId: string | null) {
  const [status, setStatus] = useState<CheckoutStatus | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | undefined>(undefined);

  useEffect(() => {
    if (!checkoutId) return;
    intervalRef.current = setInterval(async () => {
      try {
        const result = await getCheckoutStatus(checkoutId);
        setStatus(result);
        if (result.status !== "pending") clearInterval(intervalRef.current);
      } catch {
        // transient network hiccup — keep polling until it succeeds
      }
    }, 3000);
    return () => clearInterval(intervalRef.current);
  }, [checkoutId]);

  return status;
}

function MpesaForm({ event }: { event: TikitiEvent }) {
  const [phone, setPhone] = useState("");
  const [checkoutId, setCheckoutId] = useState<string | null>(null);
  const [step, setStep] = useState<Step>("form");
  const [error, setError] = useState<string | null>(null);
  const [wallet, setWallet] = useState<GeneratedWallet | null>(null);

  const status = useCheckoutPolling(step === "polling" ? checkoutId : null);

  useEffect(() => {
    if (!status) return;
    if (status.status === "success") setStep("success");
    if (status.status === "failed") {
      setError(status.failureReason || "Payment was not completed.");
      setStep("failed");
    }
  }, [status]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      const result = await initiateMpesaCheckout({ eventId: event.id, phone });
      setCheckoutId(result.checkoutId);
      setWallet(result.generatedWallet);
      setStep("polling");
    } catch {
      setError("Could not start the M-Pesa payment. Check the number and try again.");
    }
  }

  if (step === "success") return <SuccessPanel wallet={wallet} tokenId={status?.tokenId} />;
  if (step === "failed") return <FailedPanel message={error} onRetry={() => setStep("form")} />;
  if (step === "polling") {
    return (
      <div className="mt-6 flex flex-col items-center gap-2 rounded-xl border border-border bg-surface py-8 text-center">
        <Loader2 size={24} className="animate-spin text-accent-light" />
        <p className="text-sm font-medium text-ink">Check your phone</p>
        <p className="max-w-xs text-xs text-ink-muted">
          Approve the M-Pesa prompt sent to {phone}. This can take up to a minute.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-4">
      <label className="flex flex-col gap-1.5">
        <span className="text-sm font-medium text-ink">M-Pesa phone number</span>
        <input
          required
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="2547XXXXXXXX"
          className="input"
        />
      </label>
      <button
        type="submit"
        className="focus-ring flex min-h-[48px] items-center justify-center rounded-xl bg-accent px-6 py-3 font-semibold text-white transition-colors hover:bg-accent-dark"
      >
        Send payment request
      </button>
      {error && <p className="text-center text-xs text-danger">{error}</p>}
    </form>
  );
}

function CardForm({ event }: { event: TikitiEvent }) {
  const stripe = useStripe();
  const elements = useElements();
  const [step, setStep] = useState<Step>("form");
  const [error, setError] = useState<string | null>(null);
  const [checkoutId, setCheckoutId] = useState<string | null>(null);
  const [wallet, setWallet] = useState<GeneratedWallet | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const status = useCheckoutPolling(step === "polling" ? checkoutId : null);

  useEffect(() => {
    if (!status) return;
    if (status.status === "success") setStep("success");
    if (status.status === "failed") {
      setError(status.failureReason || "Payment was not completed.");
      setStep("failed");
    }
  }, [status]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!stripe || !elements) return;
    setSubmitting(true);
    setError(null);

    try {
      const { checkoutId: id, clientSecret, generatedWallet } = await createCardIntent({ eventId: event.id });
      setCheckoutId(id);
      setWallet(generatedWallet);

      const cardElement = elements.getElement(CardElement);
      if (!cardElement) throw new Error("Card field not ready");

      const result = await stripe.confirmCardPayment(clientSecret, {
        payment_method: { card: cardElement },
      });

      if (result.error) {
        setError(result.error.message || "Card payment failed.");
        setSubmitting(false);
        return;
      }

      // Stripe has confirmed on the client — the webhook mints the ticket
      // server-side once it independently verifies the same event.
      setStep("polling");
    } catch {
      setError("Could not start the card payment. Please try again.");
      setSubmitting(false);
    }
  }

  if (step === "success") return <SuccessPanel wallet={wallet} tokenId={status?.tokenId} />;
  if (step === "failed") return <FailedPanel message={error} onRetry={() => setStep("form")} />;
  if (step === "polling") {
    return (
      <div className="mt-6 flex flex-col items-center gap-2 rounded-xl border border-border bg-surface py-8 text-center">
        <Loader2 size={24} className="animate-spin text-accent-light" />
        <p className="text-sm font-medium text-ink">Confirming your payment...</p>
        <p className="max-w-xs text-xs text-ink-muted">Your ticket will mint automatically once it clears.</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-4">
      <div className="rounded-xl border border-border bg-panel p-4">
        <CardElement
          options={{
            style: {
              base: { color: "#F5F3FA", fontSize: "15px", "::placeholder": { color: "#9A94B0" } },
              invalid: { color: "#E05252" },
            },
          }}
        />
      </div>
      <button
        type="submit"
        disabled={!stripe || submitting}
        className="focus-ring flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-accent px-6 py-3 font-semibold text-white transition-colors hover:bg-accent-dark disabled:cursor-not-allowed disabled:opacity-50"
      >
        {submitting ? (
          <>
            <Loader2 size={18} className="animate-spin" /> Processing...
          </>
        ) : (
          `Pay KES ${event.priceApproxKes.toLocaleString()}`
        )}
      </button>
      {error && <p className="text-center text-xs text-danger">{error}</p>}
    </form>
  );
}

function SuccessPanel({ wallet, tokenId }: { wallet: GeneratedWallet | null; tokenId?: string }) {
  return (
    <div className="mt-6 flex flex-col items-center gap-2 rounded-xl border border-mint/30 bg-mint/10 p-6 text-center">
      <CheckCircle2 size={28} className="text-mint" />
      <p className="font-display text-sm font-semibold text-ink">Ticket minted{tokenId ? ` — #${tokenId}` : ""}</p>
      <p className="text-xs text-ink-muted">Find it under &ldquo;My Tickets&rdquo; once you sign in with this phone/email.</p>

      {wallet && (
        <div className="mt-3 w-full rounded-lg border border-border bg-surface p-3 text-left">
          <p className="text-xs font-semibold text-ink">We created a wallet to hold your ticket</p>
          <p className="mt-1 break-all font-mono text-[11px] text-ink-muted">{wallet.address}</p>
          <button
            onClick={() => downloadRecoveryFile(wallet)}
            className="focus-ring mt-2 flex items-center gap-1.5 text-xs font-medium text-accent-light hover:text-accent"
          >
            <Download size={13} /> Save recovery key
          </button>
          <p className="mt-1 text-[11px] text-ink-muted">
            Keep this somewhere safe — it&apos;s the only way to move this ticket to your own wallet later.
          </p>
        </div>
      )}
    </div>
  );
}

function FailedPanel({ message, onRetry }: { message: string | null; onRetry: () => void }) {
  return (
    <div className="mt-6 flex flex-col items-center gap-2 rounded-xl border border-danger/30 bg-danger/10 p-6 text-center">
      <XCircle size={28} className="text-danger" />
      <p className="font-display text-sm font-semibold text-ink">Payment didn&apos;t go through</p>
      <p className="text-xs text-ink-muted">{message}</p>
      <button onClick={onRetry} className="focus-ring mt-2 text-xs font-medium text-accent-light hover:text-accent">
        Try again
      </button>
    </div>
  );
}

function downloadRecoveryFile(wallet: GeneratedWallet) {
  const blob = new Blob(
    [
      `Tikiti Chain wallet recovery\n\nAddress: ${wallet.address}\nPrivate key: ${wallet.privateKey}\n\nKeep this file private — anyone with the private key can access this wallet.`,
    ],
    { type: "text/plain" }
  );
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "tikiti-wallet-recovery.txt";
  a.click();
  URL.revokeObjectURL(url);
}
