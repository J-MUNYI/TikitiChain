"use client";

import { ArrowLeft, Loader2, CheckCircle2 } from "lucide-react";
import { useAccount, useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { parseEther } from "viem";
import type { TikitiEvent } from "@/lib/mockData";
import { TIKITI_ABI, TIKITI_CONTRACT_ADDRESS } from "@/lib/contract";

export function WalletCheckout({ event, onBack }: { event: TikitiEvent; onBack: () => void }) {
  const { isConnected } = useAccount();
  const { writeContract, data: hash, isPending, error } = useWriteContract();
  const { isLoading: isConfirming, isSuccess: isConfirmed } = useWaitForTransactionReceipt({ hash });

  const remaining = event.ticketsTotal - event.ticketsSold;
  const soldOut = remaining <= 0;

  function handlePurchase() {
    writeContract({
      address: TIKITI_CONTRACT_ADDRESS,
      abi: TIKITI_ABI,
      functionName: "purchaseTicket",
      args: [BigInt(event.id)],
      value: parseEther(String(event.priceMatic)),
    });
  }

  return (
    <div>
      <button onClick={onBack} className="focus-ring flex items-center gap-1.5 text-sm text-ink-muted hover:text-ink">
        <ArrowLeft size={16} /> Back
      </button>

      {isConfirmed ? (
        <div className="mt-4 flex flex-col items-center gap-2 rounded-xl border border-mint/30 bg-mint/10 py-6 text-center">
          <CheckCircle2 size={28} className="text-mint" />
          <p className="font-display text-sm font-semibold text-ink">Ticket minted to your wallet</p>
          <p className="text-xs text-ink-muted">Find it under &ldquo;My Tickets&rdquo;</p>
        </div>
      ) : !isConnected ? (
        <p className="mt-4 rounded-xl border border-border bg-surface p-4 text-center text-sm text-ink-muted">
          Connect your wallet (top right) to purchase a ticket.
        </p>
      ) : (
        <button
          onClick={handlePurchase}
          disabled={soldOut || isPending || isConfirming}
          className="focus-ring mt-4 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-accent px-6 py-3 font-semibold text-white transition-colors hover:bg-accent-dark disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isPending || isConfirming ? (
            <>
              <Loader2 size={18} className="animate-spin" />
              {isPending ? "Confirm in wallet..." : "Minting your ticket..."}
            </>
          ) : soldOut ? (
            "Sold out"
          ) : (
            `Buy ticket — ${event.priceMatic === 0 ? "Free" : `${event.priceMatic} POL`}`
          )}
        </button>
      )}

      {error && (
        <p className="mt-3 text-center text-xs text-danger">
          We couldn&apos;t complete that purchase. Check your wallet balance and try again.
        </p>
      )}
    </div>
  );
}
