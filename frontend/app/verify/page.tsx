"use client";

import { useState } from "react";
import { useAccount, useReadContract, useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { ShieldCheck, ShieldX, ScanLine, Loader2 } from "lucide-react";
import { TIKITI_ABI, TIKITI_CONTRACT_ADDRESS } from "@/lib/contract";
import { getEventById } from "@/lib/mockData";

export default function VerifyPage() {
  const { isConnected, address } = useAccount();
  const [tokenId, setTokenId] = useState("");
  const [eventId, setEventId] = useState("");
  const [holder, setHolder] = useState("");
  const [checkedTicket, setCheckedTicket] = useState<{ tokenId: string; eventId: string } | null>(null);

  const { data: isValid, isFetching: isChecking } = useReadContract({
    address: TIKITI_CONTRACT_ADDRESS,
    abi: TIKITI_ABI,
    functionName: "isValidTicket",
    args: checkedTicket ? [BigInt(checkedTicket.tokenId), BigInt(checkedTicket.eventId), holder as `0x${string}`] : undefined,
    query: { enabled: !!checkedTicket && !!holder },
  });

  const { writeContract, isPending, isSuccess } = useWriteContract();

  const event = eventId ? getEventById(Number(eventId)) : undefined;

  function handleVerify(e: React.FormEvent) {
    e.preventDefault();
    if (!tokenId || !eventId || !holder) return;
    setCheckedTicket({ tokenId, eventId });
  }

  function handleCheckIn() {
    if (!tokenId || !eventId) return;
    writeContract({
      address: TIKITI_CONTRACT_ADDRESS,
      abi: TIKITI_ABI,
      functionName: "checkIn",
      args: [BigInt(tokenId), BigInt(eventId)],
    });
  }

  return (
    <div className="mx-auto max-w-xl py-8 sm:py-12">
      <div className="flex items-center gap-2 text-mint">
        <ScanLine size={18} />
        <span className="font-mono text-xs font-semibold uppercase tracking-widest">For organizers</span>
      </div>
      <h1 className="mt-2 font-display text-3xl font-bold text-ink">Verify a ticket</h1>
      <p className="mt-2 text-ink-muted">
        Scan or enter the details from an attendee&apos;s ticket QR to confirm it&apos;s authentic, unused,
        and belongs to the person presenting it.
      </p>

      {!isConnected && (
        <p className="mt-6 rounded-xl border border-border bg-panel p-4 text-center text-sm text-ink-muted">
          Connect the organizer wallet (top right) to verify and check in tickets.
        </p>
      )}

      <form onSubmit={handleVerify} className="mt-6 flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-4">
          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-medium text-ink">Token ID</span>
            <input value={tokenId} onChange={(e) => setTokenId(e.target.value)} placeholder="104" className="input" />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-medium text-ink">Event ID</span>
            <input value={eventId} onChange={(e) => setEventId(e.target.value)} placeholder="1" className="input" />
          </label>
        </div>
        <label className="flex flex-col gap-1.5">
          <span className="text-sm font-medium text-ink">Ticket holder wallet address</span>
          <input value={holder} onChange={(e) => setHolder(e.target.value)} placeholder="0x..." className="input font-mono text-sm" />
        </label>

        <button
          type="submit"
          disabled={!isConnected}
          className="focus-ring flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-accent px-6 py-3 font-semibold text-white transition-colors hover:bg-accent-dark disabled:cursor-not-allowed disabled:opacity-50"
        >
          Check ticket
        </button>
      </form>

      {isChecking && (
        <div className="mt-6 flex items-center justify-center gap-2 py-6 text-ink-muted">
          <Loader2 size={18} className="animate-spin" /> Checking on-chain record...
        </div>
      )}

      {checkedTicket && !isChecking && isValid !== undefined && (
        <div
          className={`mt-6 rounded-xl2 border p-6 text-center ${
            isValid ? "border-mint/30 bg-mint/10" : "border-danger/30 bg-danger/10"
          }`}
        >
          {isValid ? (
            <>
              <ShieldCheck size={28} className="mx-auto text-mint" />
              <p className="mt-2 font-display text-lg font-semibold text-ink">Valid ticket</p>
              <p className="mt-1 text-sm text-ink-muted">
                {event ? event.name : `Event #${checkedTicket.eventId}`} — owned by presenter, not yet used.
              </p>
              <button
                onClick={handleCheckIn}
                disabled={isPending || isSuccess}
                className="focus-ring mt-4 min-h-[44px] rounded-xl bg-mint px-6 py-2.5 font-semibold text-surface transition-opacity hover:opacity-90 disabled:opacity-60"
              >
                {isSuccess ? "Checked in ✓" : isPending ? "Checking in..." : "Admit & check in"}
              </button>
            </>
          ) : (
            <>
              <ShieldX size={28} className="mx-auto text-danger" />
              <p className="mt-2 font-display text-lg font-semibold text-ink">Not a valid ticket</p>
              <p className="mt-1 text-sm text-ink-muted">
                This ticket has already been used, doesn&apos;t belong to this wallet, or doesn&apos;t exist.
              </p>
            </>
          )}
        </div>
      )}
    </div>
  );
}
