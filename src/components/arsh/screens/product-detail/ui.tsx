import { AlertTriangle, Check, Minus, Plus, XCircle } from "lucide-react";
import { focusRing } from "./classes";

export function Switch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative h-6 w-[42px] shrink-0 rounded-full transition-colors ${focusRing} ${
        checked ? "bg-accent" : "bg-control-track hover:bg-control-track-hover"
      }`}
    >
      <span
        aria-hidden
        className="absolute top-[2px] size-5 rounded-full bg-white shadow-[var(--control-thumb-shadow)] transition-[inset-inline-start] duration-200"
        style={{ insetInlineStart: checked ? 20 : 2 }}
      />
    </button>
  );
}

export interface SegmentOption {
  id: string;
  label: string;
}

export function Segmented({
  options,
  value,
  onChange,
  label,
  small = false,
}: {
  options: SegmentOption[];
  value: string;
  onChange: (id: string) => void;
  label: string;
  small?: boolean;
}) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={`flex shrink-0 items-center gap-0.5 rounded-[14px] bg-surface-muted p-1 ${
        small ? "h-[34px]" : "h-[38px] max-[699px]:h-12"
      }`}
    >
      {options.map((option) => {
        const selected = option.id === value;
        return (
          <button
            key={option.id}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(option.id)}
            className={`rounded-[11px] px-3 text-sm leading-[19px] transition-colors ${focusRing} ${
              small ? "h-[26px]" : "h-[30px] max-[699px]:h-10"
            } ${
              selected
                ? "bg-surface font-normal text-accent shadow-resting"
                : "text-secondary hover:text-foreground"
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

export type StockState = "in" | "low" | "out" | "backorder";

export function StockStatus({ state, text }: { state: StockState; text: string }) {
  const Icon = state === "in" ? Check : state === "out" ? XCircle : AlertTriangle;
  const tone =
    state === "in"
      ? "text-success"
      : state === "out"
        ? "text-danger"
        : "text-warning";
  return (
    <span className="inline-flex items-center gap-1.5 text-sm text-secondary">
      <Icon className={`size-3.5 shrink-0 ${tone}`} strokeWidth={1.8} aria-hidden />
      <bdi dir="ltr">{text}</bdi>
    </span>
  );
}

export function Stepper({
  value,
  onChange,
  decreaseLabel,
  increaseLabel,
  label,
  min = 0,
  max = 999,
  compact = false,
}: {
  value: number;
  onChange: (next: number) => void;
  decreaseLabel: string;
  increaseLabel: string;
  label: string;
  min?: number;
  max?: number;
  compact?: boolean;
}) {
  const clamp = (n: number) => Math.max(min, Math.min(max, n));
  return (
    <div
      className={`flex items-center rounded-[14px] border border-border bg-surface shadow-resting ${
        compact ? "h-[42px] px-1" : "h-[38px] px-1"
      }`}
    >
      <button
        type="button"
        aria-label={decreaseLabel}
        disabled={value <= min}
        onClick={() => onChange(clamp(value - 1))}
        className={`grid size-6 shrink-0 place-items-center rounded-[10px] text-secondary transition-colors hover:bg-surface-muted hover:text-foreground disabled:opacity-40 ${focusRing}`}
      >
        <Minus className="size-3.5" strokeWidth={1.6} aria-hidden />
      </button>
      <input
        aria-label={label}
        inputMode="numeric"
        value={value}
        onChange={(e) => {
          const n = Number(e.target.value.replace(/[^0-9]/g, ""));
          if (!Number.isNaN(n)) onChange(clamp(n));
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowUp") {
            e.preventDefault();
            onChange(clamp(value + 1));
          } else if (e.key === "ArrowDown") {
            e.preventDefault();
            onChange(clamp(value - 1));
          }
        }}
        className="w-10 min-w-0 flex-1 bg-transparent text-center text-[15px] tabular-nums text-foreground outline-none"
      />
      <button
        type="button"
        aria-label={increaseLabel}
        disabled={value >= max}
        onClick={() => onChange(clamp(value + 1))}
        className={`grid size-6 shrink-0 place-items-center rounded-[10px] text-secondary transition-colors hover:bg-surface-muted hover:text-foreground disabled:opacity-40 ${focusRing}`}
      >
        <Plus className="size-3.5" strokeWidth={1.6} aria-hidden />
      </button>
    </div>
  );
}
