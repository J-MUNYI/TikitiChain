"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { EventCard } from "@/components/EventCard";
import { CategoryPill } from "@/components/CategoryPill";
import { CATEGORIES, MOCK_EVENTS } from "@/lib/mockData";

export default function HomePage() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string | null>(null);

  const filtered = useMemo(() => {
    return MOCK_EVENTS.filter((e) => {
      const matchesQuery = e.name.toLowerCase().includes(query.toLowerCase());
      const matchesCategory = !category || e.category === category;
      return matchesQuery && matchesCategory;
    });
  }, [query, category]);

  return (
    <div className="py-8 sm:py-12">
      <div className="max-w-2xl">
        <p className="font-mono text-xs font-semibold uppercase tracking-widest text-mint">
          Every ticket, verifiably real
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold text-ink sm:text-4xl">
          Discover events near you
        </h1>
        <p className="mt-2 text-ink-muted">
          Tech conferences, concerts, sports, workshops — all ticketed on-chain so every ticket is
          impossible to fake and instant to verify.
        </p>
      </div>

      <div className="mt-6 flex flex-col gap-4">
        <div className="relative">
          <Search size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-muted" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            type="text"
            placeholder="Search events..."
            className="focus-ring w-full rounded-xl border border-border bg-panel py-3 pl-11 pr-4 text-ink placeholder:text-ink-muted/60"
          />
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1">
          <CategoryPill label="All" active={category === null} onClick={() => setCategory(null)} />
          {CATEGORIES.map((c) => (
            <CategoryPill key={c} label={c} active={category === c} onClick={() => setCategory(c)} />
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="mt-16 flex flex-col items-center rounded-xl2 border border-dashed border-border py-16 text-center">
          <p className="font-display text-lg font-semibold text-ink">No events match your search</p>
          <p className="mt-1 max-w-sm text-sm text-ink-muted">
            Try a different keyword or category — or check back soon as new events are added often.
          </p>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-5 pb-16 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((event) => (
            <EventCard key={event.id} event={event} />
          ))}
        </div>
      )}
    </div>
  );
}
