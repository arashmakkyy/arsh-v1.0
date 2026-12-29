import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { format } from "./data-grid-model";

export function Calendar({
  value,
  onPick,
  onClose,
}: {
  value: string | null;
  onPick: (isoDay: string) => void;
  onClose: () => void;
}) {
  const base = value ? new Date(Date.parse(value)) : new Date();
  const [view, setView] = useState({ y: base.getUTCFullYear(), m: base.getUTCMonth() });
  const [focused, setFocused] = useState(value);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current?.querySelector<HTMLButtonElement>("[data-focused='true']")?.focus();
  }, [view]);
  const first = new Date(Date.UTC(view.y, view.m, 1));
  const startOffset = first.getUTCDay();
  const daysInMonth = new Date(Date.UTC(view.y, view.m + 1, 0)).getUTCDate();
  const cells: (string | null)[] = [
    ...Array.from({ length: startOffset }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) =>
      new Date(Date.UTC(view.y, view.m, i + 1)).toISOString().slice(0, 10),
    ),
  ];
  const shiftMonth = (delta: number) => {
    const total = view.y * 12 + view.m + delta;
    setView({ y: Math.floor(total / 12), m: total % 12 });
  };
  const moveFocus = (days: number) => {
    const current = focused ?? new Date(Date.UTC(view.y, view.m, 1)).toISOString().slice(0, 10);
    const next = new Date(Date.parse(current) + days * 86400000).toISOString().slice(0, 10);
    setFocused(next);
    const [y, m] = next.split("-").map(Number) as [number, number];
    if (y !== view.y || m - 1 !== view.m) setView({ y, m: m - 1 });
  };
  return (
    <div
      ref={ref}
      role="dialog"
      aria-label="Choose a date"
      className="absolute start-0 top-full z-50 mt-1 w-64 rounded-2xl border border-border bg-surface p-3 shadow-[var(--shadow-floating)]"
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          e.preventDefault();
          onClose();
        } else if (e.key.startsWith("Arrow")) {
          e.preventDefault();
          moveFocus(e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : e.key === "ArrowDown" ? 7 : -7);
        }
        e.stopPropagation();
      }}
    >
      <div className="mb-2 flex items-center justify-between">
        <button type="button" aria-label="Previous month" className="flex size-7 items-center justify-center rounded-lg hover:bg-surface-muted [&_svg]:size-4 rtl:-scale-x-100" onClick={() => shiftMonth(-1)}>
          <ChevronLeft />
        </button>
        <span className="text-[13px] font-medium">
          {new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric", timeZone: "UTC" }).format(first)}
        </span>
        <button type="button" aria-label="Next month" className="flex size-7 items-center justify-center rounded-lg hover:bg-surface-muted [&_svg]:size-4 rtl:-scale-x-100" onClick={() => shiftMonth(1)}>
          <ChevronRight />
        </button>
      </div>
      <div className="grid grid-cols-7 text-center text-[11px] text-muted">
        {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((d) => (
          <span key={d} className="py-1">{d}</span>
        ))}
      </div>
      <div className="grid grid-cols-7">
        {cells.map((day, i) =>
          day === null ? (
            <span key={i} />
          ) : (
            <button
              key={day}
              type="button"
              data-focused={day === focused}
              tabIndex={day === focused ? 0 : -1}
              aria-label={format(day, { key: "d", label: "Date", type: "date" })}
              aria-pressed={day === value}
              className={`flex h-8 items-center justify-center rounded-lg text-[13px] hover:bg-surface-muted ${
                day === value ? "bg-accent font-medium text-accent-foreground hover:bg-accent" : ""
              }`}
              onClick={() => onPick(day)}
              onFocus={() => setFocused(day)}
            >
              {Number(day.slice(8))}
            </button>
          ),
        )}
      </div>
    </div>
  );
}
