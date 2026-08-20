"use client";

import Image from "next/image";
import { notFound, useParams } from "next/navigation";
import { Calendar, MapPin, User, ShieldCheck } from "lucide-react";
import { getEventById } from "@/lib/mockData";
import { CheckoutFork } from "@/components/CheckoutFork";

export default function EventDetailPage() {
  const params = useParams<{ id: string }>();
  const event = getEventById(Number(params.id));

  if (!event) return notFound();

  const remaining = event.ticketsTotal - event.ticketsSold;
  const soldOut = remaining <= 0;

  return (
    <div className="grid grid-cols-1 gap-8 py-8 sm:py-12 lg:grid-cols-5 lg:gap-12">
      <div className="lg:col-span-3">
        <div className="relative h-64 w-full overflow-hidden rounded-xl2 sm:h-80">
          <Image src={event.image} alt="" fill className="object-cover" sizes="60vw" priority />
        </div>

        <span className="mt-5 inline-block rounded-full bg-panel px-3 py-1 text-xs font-medium text-ink-muted">
          {event.category}
        </span>
        <h1 className="mt-3 font-display text-2xl font-bold text-ink sm:text-3xl">{event.name}</h1>

        <div className="mt-4 flex flex-col gap-2.5 text-sm text-ink-muted">
          <span className="flex items-center gap-2">
            <Calendar size={16} className="text-accent-light" />
            {new Date(event.date).toLocaleString("en-KE", { dateStyle: "full", timeStyle: "short" })}
          </span>
          <span className="flex items-center gap-2">
            <MapPin size={16} className="text-accent-light" />
            {event.venue}
          </span>
          <span className="flex items-center gap-2">
            <User size={16} className="text-accent-light" />
            Hosted by {event.organizer}
          </span>
        </div>

        <p className="mt-6 text-ink-muted">{event.description}</p>

        <div className="mt-6 flex items-start gap-3 rounded-xl2 border border-border bg-panel p-4">
          <ShieldCheck size={20} className="mt-0.5 shrink-0 text-mint" />
          <p className="text-sm text-ink-muted">
            Every ticket for this event is minted as a unique on-chain token — it can&apos;t be duplicated,
            forged, or resold without a transparent record, whether you pay with a wallet or with M-Pesa/card.
          </p>
        </div>
      </div>

      <div className="lg:col-span-2">
        <div className="sticky top-24 rounded-xl2 border border-border bg-panel p-6">
          <div className="flex items-baseline justify-between">
            <span className="font-mono text-2xl font-bold text-ink">
              {event.priceMatic === 0 ? "Free" : `${event.priceMatic} POL`}
            </span>
            <span className="text-xs text-ink-muted">≈ KES {event.priceApproxKes.toLocaleString()}</span>
          </div>

          <p className="mt-1 text-sm text-ink-muted">
            {soldOut ? "This event is sold out" : `${remaining} of ${event.ticketsTotal} tickets remaining`}
          </p>

          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-surface">
            <div
              className="h-full rounded-full bg-accent"
              style={{ width: `${Math.min(100, (event.ticketsSold / event.ticketsTotal) * 100)}%` }}
            />
          </div>

          <div className="mt-6">
            {soldOut ? (
              <p className="rounded-xl border border-border bg-surface p-4 text-center text-sm text-ink-muted">
                This event is sold out.
              </p>
            ) : (
              <CheckoutFork event={event} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
