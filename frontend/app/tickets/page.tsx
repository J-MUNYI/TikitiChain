"use client";

import { useState } from "react";
import { useAccount } from "wagmi";
import { QRCodeSVG } from "qrcode.react";
import { Wallet, Ticket as TicketIcon, X } from "lucide-react";
import { MOCK_EVENTS } from "@/lib/mockData";

// Illustrative "owned tickets" for the connected wallet. In production this
// comes from reading Transfer/TicketPurchased events (or a subgraph) for
// tokens owned by `address`, then joining against event metadata.
const MOCK_OWNED_TICKETS = [
  { tokenId: 104, eventId: 1, checkedIn: false },
  { tokenId: 87, eventId: 2, checkedIn: false },
  { tokenId: 12, eventId: 5, checkedIn: true },
];

export default function MyTicketsPage() {
  const { isConnected, address } = useAccount();
  const [openTicket, setOpenTicket] = useState<number | null>(null);

  if (!isConnected) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-xl2 border border-dashed border-border py-24 text-center">
        <Wallet size={28} className="text-ink-muted" />
        <p className="font-display text-lg font-semibold text-ink">Connect your wallet</p>
        <p className="max-w-sm text-sm text-ink-muted">
          Connect the wallet (top right) you used to purchase tickets to view them here.
        </p>
      </div>
    );
  }

  if (MOCK_OWNED_TICKETS.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-xl2 border border-dashed border-border py-24 text-center">
        <TicketIcon size={28} className="text-ink-muted" />
        <p className="font-display text-lg font-semibold text-ink">No tickets yet</p>
        <p className="max-w-sm text-sm text-ink-muted">
          Tickets you purchase will show up here, ready to check in at the door.
        </p>
      </div>
    );
  }

  return (
    <div className="py-8 sm:py-12">
      <h1 className="font-display text-3xl font-bold text-ink">My tickets</h1>
      <p className="mt-2 text-ink-muted">Every ticket below is a unique token owned by your connected wallet.</p>

      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {MOCK_OWNED_TICKETS.map((ticket) => {
          const event = MOCK_EVENTS.find((e) => e.id === ticket.eventId)!;
          return (
            <button
              key={ticket.tokenId}
              onClick={() => setOpenTicket(ticket.tokenId)}
              className="focus-ring rounded-xl2 border border-border bg-panel p-5 text-left transition-transform hover:-translate-y-0.5"
            >
              <div className="flex items-start justify-between">
                <span className="rounded-full bg-surface px-2.5 py-1 text-xs text-ink-muted">
                  {event.category}
                </span>
                <span
                  className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                    ticket.checkedIn ? "bg-ink-muted/20 text-ink-muted" : "bg-mint/15 text-mint"
                  }`}
                >
                  {ticket.checkedIn ? "Used" : "Valid"}
                </span>
              </div>
              <h3 className="mt-3 font-display text-base font-semibold text-ink">{event.name}</h3>
              <p className="mt-1 text-sm text-ink-muted">{event.venue}</p>
              <p className="mt-3 font-mono text-xs text-ink-muted">Token #{ticket.tokenId}</p>
            </button>
          );
        })}
      </div>

      {openTicket !== null && (
        <TicketModal
          ticket={MOCK_OWNED_TICKETS.find((t) => t.tokenId === openTicket)!}
          address={address!}
          onClose={() => setOpenTicket(null)}
        />
      )}
    </div>
  );
}

function TicketModal({
  ticket,
  address,
  onClose,
}: {
  ticket: (typeof MOCK_OWNED_TICKETS)[number];
  address: string;
  onClose: () => void;
}) {
  const event = MOCK_EVENTS.find((e) => e.id === ticket.eventId)!;
  // Payload the door-scanner reads: enough to call isValidTicket(tokenId, eventId, holder) on-chain.
  const qrPayload = JSON.stringify({ tokenId: ticket.tokenId, eventId: ticket.eventId, holder: address });

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-4 backdrop-blur-sm transition-all sm:items-center"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm rounded-xl2 border border-border bg-panel p-6"
      >
        <div className="flex items-start justify-between">
          <h3 className="font-display text-lg font-semibold text-ink">{event.name}</h3>
          <button aria-label="Close ticket" onClick={onClose} className="focus-ring rounded-lg p-1 text-ink-muted hover:text-ink">
            <X size={20} />
          </button>
        </div>
        <p className="mt-1 text-sm text-ink-muted">{event.venue}</p>

        <div className="mt-5 flex justify-center rounded-xl bg-white p-4">
          <QRCodeSVG value={qrPayload} size={200} />
        </div>

        <p className="mt-4 text-center font-mono text-xs text-ink-muted">Token #{ticket.tokenId}</p>
        <p className="mt-1 text-center text-xs text-ink-muted">
          {ticket.checkedIn ? "This ticket has already been used for entry." : "Show this code at check-in."}
        </p>
      </div>
    </div>
  );
}
