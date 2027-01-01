import { Check, Minus } from "lucide-react";
import { cn } from "./cn";
import type { ListingProduct } from "./types";

export function totalStock(p: ListingProduct): number {
  if (p.stock) return Object.values(p.stock).reduce((a, b) => a + b, 0);
  return p.inStock ? 12 * Math.max(1, p.sizes.length) : 0;
}

export function stockState(p: ListingProduct): "out" | "low" | "in" {
  const t = totalStock(p);
  return t === 0 ? "out" : t <= 10 ? "low" : "in";
}

export function money(value: number, currency: string, locale: string): string {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(value);
}

export function CheckBox({
  checked,
  indeterminate,
  onToggle,
  label,
  className,
}: {
  checked: boolean;
  indeterminate?: boolean;
  onToggle: (shift: boolean) => void;
  label: string;
  className?: string;
}) {
  const on = checked || indeterminate;
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={indeterminate ? "mixed" : checked}
      aria-label={label}
      onClick={(e) => {
        e.stopPropagation();
        onToggle(e.shiftKey);
      }}
      className={cn(
        "flex size-7 shrink-0 items-center justify-center rounded-lg outline-none transition active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-accent",
        className,
      )}
    >
      <span
        className={cn(
          "flex size-[18px] items-center justify-center rounded-[5px] border transition-colors",
          on
            ? "border-accent bg-accent text-white"
            : "border-border-strong bg-surface text-transparent",
        )}
      >
        {indeterminate && !checked ? (
          <Minus size={12} strokeWidth={2.5} aria-hidden="true" />
        ) : (
          <Check size={12} strokeWidth={2.5} aria-hidden="true" />
        )}
      </span>
    </button>
  );
}

export function Switch({
  on,
  onToggle,
  label,
}: {
  on: boolean;
  onToggle: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={onToggle}
      className={cn(
        "relative h-6 w-[42px] shrink-0 rounded-full outline-none transition-colors focus-visible:ring-2 focus-visible:ring-accent",
        on ? "bg-accent" : "bg-border-strong/60",
      )}
    >
      <span
        className={cn(
          "absolute top-[3px] size-[18px] rounded-full bg-white shadow transition-all",
          on ? "end-[3px]" : "start-[3px]",
        )}
      />
    </button>
  );
}

export function Meter({ value, tone }: { value: number; tone: "out" | "low" | "in" }) {
  return (
    <span className="h-1 w-11 shrink-0 overflow-hidden rounded-full bg-border" aria-hidden="true">
      <span
        className={cn(
          "block h-full rounded-full transition-all duration-500",
          tone === "in" ? "bg-success" : tone === "low" ? "bg-warning" : "bg-transparent",
        )}
        style={{ width: `${Math.min(100, Math.max(tone === "out" ? 0 : 6, value))}%` }}
      />
    </span>
  );
}

export function StatusPill({ status, label }: { status: string; label: string }) {
  return (
    <span
      className={cn(
        "inline-flex h-[22px] items-center rounded-full px-2 text-xs font-medium",
        status === "active"
          ? "bg-surface text-success ring-1 ring-success/40"
          : "bg-surface-muted text-secondary ring-1 ring-border",
      )}
    >
      {label}
    </span>
  );
}
