"use client";

import { useState } from "react";
import { useAccount, useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { parseEther } from "viem";
import { CalendarPlus, Loader2, CheckCircle2 } from "lucide-react";
import { CATEGORIES } from "@/lib/mockData";
import { TIKITI_ABI, TIKITI_CONTRACT_ADDRESS } from "@/lib/contract";

export default function CreateEventPage() {
  const { isConnected } = useAccount();
  const { writeContract, data: hash, isPending, error } = useWriteContract();
  const { isLoading: isConfirming, isSuccess: isConfirmed } = useWaitForTransactionReceipt({ hash });

  const [form, setForm] = useState({
    name: "",
    description: "",
    category: CATEGORIES[0],
    date: "",
    venue: "",
    priceMatic: "",
    maxTickets: "",
  });

  function update<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    // In production: upload { name, description, category, date, venue, image }
    // to IPFS/NFT.storage first, then pass the resulting URI here.
    const metadataURI = `ipfs://pending-upload/${encodeURIComponent(form.name)}`;

    writeContract({
      address: TIKITI_CONTRACT_ADDRESS,
      abi: TIKITI_ABI,
      functionName: "createEvent",
      args: [parseEther(form.priceMatic || "0"), BigInt(form.maxTickets || "0"), metadataURI],
    });
  }

  const canSubmit = form.name && form.date && form.venue && form.maxTickets;

  return (
    <div className="mx-auto max-w-2xl py-8 sm:py-12">
      <div className="flex items-center gap-2 text-mint">
        <CalendarPlus size={18} />
        <span className="font-mono text-xs font-semibold uppercase tracking-widest">For organizers</span>
      </div>
      <h1 className="mt-2 font-display text-3xl font-bold text-ink">Create an event</h1>
      <p className="mt-2 text-ink-muted">
        Publish your event and every ticket sold will be minted as a unique, verifiable token on-chain.
      </p>

      {isConfirmed ? (
        <div className="mt-8 flex flex-col items-center gap-3 rounded-xl2 border border-mint/30 bg-mint/10 p-10 text-center">
          <CheckCircle2 size={32} className="text-mint" />
          <p className="font-display text-lg font-semibold text-ink">Event published on-chain</p>
          <p className="text-sm text-ink-muted">
            It&apos;s now live for discovery. Ticket sales will route straight to your wallet.
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-5">
          <Field label="Event name">
            <input
              required
              value={form.name}
              onChange={(e) => update("name", e.target.value)}
              placeholder="e.g. DevFest Nairobi 2026"
              className="input"
            />
          </Field>

          <Field label="Description">
            <textarea
              value={form.description}
              onChange={(e) => update("description", e.target.value)}
              rows={4}
              placeholder="What should attendees expect?"
              className="input resize-none"
            />
          </Field>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <Field label="Category">
              <select
                value={form.category}
                onChange={(e) => update("category", e.target.value as (typeof CATEGORIES)[number])}
                className="input"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </Field>

            <Field label="Date & time">
              <input
                required
                type="datetime-local"
                value={form.date}
                onChange={(e) => update("date", e.target.value)}
                className="input"
              />
            </Field>
          </div>

          <Field label="Venue / location">
            <input
              required
              value={form.venue}
              onChange={(e) => update("venue", e.target.value)}
              placeholder="e.g. Sarit Expo Centre, Nairobi"
              className="input"
            />
          </Field>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <Field label="Ticket price (POL)" hint="Use 0 for a free event">
              <input
                required
                type="number"
                min="0"
                step="0.001"
                value={form.priceMatic}
                onChange={(e) => update("priceMatic", e.target.value)}
                placeholder="0.02"
                className="input"
              />
            </Field>

            <Field label="Tickets available">
              <input
                required
                type="number"
                min="1"
                value={form.maxTickets}
                onChange={(e) => update("maxTickets", e.target.value)}
                placeholder="200"
                className="input"
              />
            </Field>
          </div>

          {!isConnected && (
            <p className="rounded-xl border border-border bg-panel p-4 text-center text-sm text-ink-muted">
              Connect your wallet (top right) to publish this event.
            </p>
          )}

          <button
            type="submit"
            disabled={!canSubmit || !isConnected || isPending || isConfirming}
            className="focus-ring flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-accent px-6 py-3 font-semibold text-white transition-colors hover:bg-accent-dark disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isPending || isConfirming ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                {isPending ? "Confirm in wallet..." : "Publishing..."}
              </>
            ) : (
              "Publish event"
            )}
          </button>

          {error && (
            <p className="text-center text-xs text-danger">
              We couldn&apos;t publish this event. Double-check the fields and try again.
            </p>
          )}
        </form>
      )}
    </div>
  );
}

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-sm font-medium text-ink">{label}</span>
      {children}
      {hint && <span className="text-xs text-ink-muted">{hint}</span>}
    </label>
  );
}
