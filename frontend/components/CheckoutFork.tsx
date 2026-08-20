"use client";

import { useState } from "react";
import { Wallet, Smartphone } from "lucide-react";
import type { TikitiEvent } from "@/lib/mockData";
import { WalletCheckout } from "./WalletCheckout";
import { FiatCheckout } from "./FiatCheckout";

type Mode = "choose" | "wallet" | "fiat";

export function CheckoutFork({ event }: { event: TikitiEvent }) {
  const [mode, setMode] = useState<Mode>("choose");

  if (mode === "wallet") return <WalletCheckout event={event} onBack={() => setMode("choose")} />;
  if (mode === "fiat") return <FiatCheckout event={event} onBack={() => setMode("choose")} />;

  return (
    <div className="flex flex-col gap-3">
      <button
        onClick={() => setMode("wallet")}
        className="focus-ring flex min-h-[64px] items-center gap-3 rounded-xl border border-border bg-surface p-4 text-left transition-colors hover:border-accent-light"
      >
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-accent/15 text-accent-light">
          <Wallet size={20} />
        </span>
        <span>
          <span className="block text-sm font-semibold text-ink">Pay with crypto wallet</span>
          <span className="block text-xs text-ink-muted">MetaMask, Rainbow, Coinbase Wallet & more</span>
        </span>
      </button>

      <button
        onClick={() => setMode("fiat")}
        className="focus-ring flex min-h-[64px] items-center gap-3 rounded-xl border border-border bg-surface p-4 text-left transition-colors hover:border-accent-light"
      >
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-mint/15 text-mint">
          <Smartphone size={20} />
        </span>
        <span>
          <span className="block text-sm font-semibold text-ink">Pay with M-Pesa or card</span>
          <span className="block text-xs text-ink-muted">No wallet needed — we&apos;ll set one up for you</span>
        </span>
      </button>
    </div>
  );
}
