import Image from "next/image";
import Link from "next/link";
import { MapPin, Calendar } from "lucide-react";
import type { TikitiEvent } from "@/lib/mockData";

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-KE", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

export function EventCard({ event }: { event: TikitiEvent }) {
  const remaining = event.ticketsTotal - event.ticketsSold;
  const soldOut = remaining <= 0;
  const almostGone = !soldOut && remaining / event.ticketsTotal < 0.15;

  return (
    <Link
      href={`/events/${event.id}`}
      className="focus-ring group block overflow-hidden rounded-xl2 border border-border bg-panel transition-transform hover:-translate-y-0.5"
    >
      <div className="relative h-44 w-full overflow-hidden">
        <Image
          src={event.image}
          alt=""
          fill
          className="object-cover transition-transform duration-300 group-hover:scale-105"
          sizes="(max-width: 768px) 100vw, 33vw"
        />
        <span className="absolute left-3 top-3 rounded-full bg-surface/80 px-3 py-1 text-xs font-medium text-ink backdrop-blur-sm">
          {event.category}
        </span>
        {soldOut && (
          <span className="absolute right-3 top-3 rounded-full bg-danger/90 px-3 py-1 text-xs font-semibold text-white">
            Sold out
          </span>
        )}
        {!soldOut && almostGone && (
          <span className="absolute right-3 top-3 rounded-full bg-mint/90 px-3 py-1 text-xs font-semibold text-surface">
            Almost gone
          </span>
        )}
      </div>

      <div className="p-4">
        <h3 className="font-display text-base font-semibold leading-snug text-ink">{event.name}</h3>

        <div className="mt-2 flex flex-col gap-1.5 text-sm text-ink-muted">
          <span className="flex items-center gap-1.5">
            <Calendar size={14} />
            {formatDate(event.date)}
          </span>
          <span className="flex items-center gap-1.5">
            <MapPin size={14} />
            {event.venue}
          </span>
        </div>

        <div className="mt-3 flex items-center justify-between border-t border-border pt-3">
          <span className="font-mono text-sm font-semibold text-mint">
            {event.priceMatic === 0 ? "Free" : `${event.priceMatic} POL`}
          </span>
          <span className="text-xs text-ink-muted">
            {soldOut ? "0 left" : `${remaining} of ${event.ticketsTotal} left`}
          </span>
        </div>
      </div>
    </Link>
  );
}
