"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { Ticket, Menu } from "lucide-react";
import { useState } from "react";

const LINKS = [
  { href: "/", label: "Discover" },
  { href: "/create", label: "Create Event" },
  { href: "/tickets", label: "My Tickets" },
  { href: "/verify", label: "Verify" },
];

export function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-surface/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2 font-display text-lg font-semibold text-ink">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent">
            <Ticket size={18} className="text-white" />
          </span>
          Tikiti Chain
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {LINKS.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`focus-ring rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
                  active ? "bg-panel text-ink" : "text-ink-muted hover:text-ink"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <div className="hidden sm:block">
            <ConnectButton showBalance={false} chainStatus="icon" />
          </div>
          <button
            aria-label="Open menu"
            className="focus-ring flex h-11 w-11 items-center justify-center rounded-lg text-ink md:hidden"
            onClick={() => setOpen((v) => !v)}
          >
            <Menu size={22} />
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-border px-4 pb-4 pt-2 md:hidden">
          <nav className="flex flex-col gap-1">
            {LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="focus-ring min-h-[48px] rounded-lg px-3.5 py-3 text-sm font-medium text-ink-muted hover:bg-panel hover:text-ink"
              >
                {link.label}
              </Link>
            ))}
          </nav>
          <div className="mt-3">
            <ConnectButton showBalance={false} chainStatus="icon" />
          </div>
        </div>
      )}
    </header>
  );
}
