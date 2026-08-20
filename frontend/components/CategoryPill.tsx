"use client";

export function CategoryPill({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`focus-ring min-h-[40px] whitespace-nowrap rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
        active
          ? "border-accent bg-accent text-white"
          : "border-border bg-panel text-ink-muted hover:text-ink"
      }`}
      aria-pressed={active}
    >
      {label}
    </button>
  );
}
