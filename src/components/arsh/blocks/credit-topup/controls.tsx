import { useRef } from "react";
import type { KeyboardEvent, PointerEvent } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Plus } from "lucide-react";
import { cn } from "./cn";
import { motionTokens } from "./motion";
import { ACCENT_BG } from "./balance";
import { RollingNumber, formatCredits, formatMoneyShort } from "./rolling";
import { quoteCredits } from "./types";
import type { CreditPricing, CreditTopupLabels } from "./types";

export function rovingKey(
  e: KeyboardEvent,
  index: number,
  count: number,
  select: (i: number) => void,
  refs: Array<HTMLButtonElement | null>,
) {
  const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
  let next: number | null = null;
  if (e.key === "ArrowRight") next = index + (rtl ? -1 : 1);
  else if (e.key === "ArrowLeft") next = index + (rtl ? 1 : -1);
  else if (e.key === "Home") next = 0;
  else if (e.key === "End") next = count - 1;
  if (next === null) return;
  e.preventDefault();
  const clamped = Math.max(0, Math.min(count - 1, next));
  select(clamped);
  refs[clamped]?.focus();
}

export function PackPicker({
  packs,
  credits,
  pricing,
  onSelect,
}: {
  packs: number[];
  credits: number;
  pricing: CreditPricing;
  onSelect: (credits: number) => void;
}) {
  const refs = useRef<Array<HTMLButtonElement | null>>([]);
  const reduced = useReducedMotion();
  return (
    <div role="radiogroup" aria-label="Credit packs" className="grid grid-cols-3 gap-2">
      {packs.map((pack, i) => {
        const quote = quoteCredits(pack, pricing);
        const percent = pack > 0 ? Math.round((quote.bonus / pack) * 100) : 0;
        const selected = credits === pack;
        return (
          <button
            key={pack}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="radio"
            aria-checked={selected}
            aria-label={`${formatCredits(pack)} credits, ${formatMoneyShort(quote.price, pricing.currency)}${percent ? `, ${percent}% bonus` : ""}`}
            tabIndex={selected || (!packs.includes(credits) && i === 0) ? 0 : -1}
            onClick={() => onSelect(pack)}
            onKeyDown={(e) => rovingKey(e, i, packs.length, (j) => onSelect(packs[j] ?? pack), refs.current)}
            className={cn(
              "relative flex flex-col gap-1 rounded-[10px] border bg-surface p-3 text-start transition-colors @max-[450px]:p-2",
              "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
              selected ? "border-transparent" : "border-border hover:bg-surface-muted",
            )}
          >
            {selected && (
              <motion.span
                layoutId="credit-pack-ring"
                aria-hidden="true"
                transition={reduced ? { duration: 0 } : { duration: 0.24, ease: motionTokens.ease.standard }}
                className="absolute inset-0 rounded-[10px] bg-[color-mix(in_oklab,var(--accent)_6%,transparent)] shadow-[inset_0_0_0_1.5px_var(--accent)] dark:shadow-[inset_0_0_0_1.5px_oklch(from_var(--accent)_max(l,min(calc(l+0.08),0.63))_c_h)]"
              />
            )}
            <span dir="ltr" className="relative block h-[18.2px] text-[13px] leading-[18.2px] font-medium text-foreground">
              {formatCredits(pack)}
            </span>
            <span className="relative flex h-[22px] flex-wrap items-center gap-x-1 gap-y-[3px] @max-[450px]:h-auto @max-[450px]:flex-col @max-[450px]:items-start">
              <span dir="ltr" className="text-xs leading-[16.8px] text-muted">
                {formatMoneyShort(quote.price, pricing.currency)}
              </span>
              {percent > 0 && (
                <span
                  dir="ltr"
                  className="ms-auto inline-flex h-[22px] items-center rounded-full border border-[color-mix(in_oklab,var(--success)_20%,transparent)] bg-[color-mix(in_oklab,var(--success)_8%,transparent)] px-2 py-[2px] text-xs leading-4 font-medium text-[var(--success)] @max-[450px]:ms-0 @max-[450px]:px-1"
                >
                  +{percent}%
                </span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}

export function AmountSlider({
  credits,
  range,
  labels,
  onChange,
}: {
  credits: number;
  range: { min: number; max: number; step: number };
  labels: CreditTopupLabels;
  onChange: (credits: number) => void;
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const pct = ((credits - range.min) / (range.max - range.min)) * 100;
  const clamp = (v: number) =>
    Math.max(range.min, Math.min(range.max, Math.round(v / range.step) * range.step));
  const fromPointer = (e: PointerEvent) => {
    const el = trackRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const rtl = getComputedStyle(el).direction === "rtl";
    const ratio = rtl ? (rect.right - e.clientX) / rect.width : (e.clientX - rect.left) / rect.width;
    onChange(clamp(range.min + ratio * (range.max - range.min)));
  };
  return (
    <div>
      <div className="flex h-[18.85px] items-baseline justify-between gap-4">
        <span className="inline-flex items-center gap-2 text-[13px] leading-[18.85px] font-medium text-foreground">
          {labels.customAmount}
        </span>
        <span className="inline-flex items-baseline gap-1 text-[13px] leading-[18.85px] text-secondary">
          <RollingNumber text={formatCredits(credits)} cellEm={1.45} />
          <span>{labels.credits}</span>
        </span>
      </div>
      <div className="px-[11px]">
        <div
          ref={trackRef}
          role="slider"
          tabIndex={0}
          aria-label={labels.customAmount}
          aria-valuemin={range.min}
          aria-valuemax={range.max}
          aria-valuenow={credits}
          aria-valuetext={`${formatCredits(credits)} ${labels.credits}`}
          className="relative h-[38px] cursor-pointer touch-none rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            fromPointer(e);
          }}
          onPointerMove={(e) => {
            if (e.buttons > 0) fromPointer(e);
          }}
          onKeyDown={(e) => {
            const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
            const dir = rtl ? -1 : 1;
            let next: number | null = null;
            if (e.key === "ArrowRight") next = credits + dir * range.step;
            else if (e.key === "ArrowLeft") next = credits - dir * range.step;
            else if (e.key === "ArrowUp") next = credits + range.step;
            else if (e.key === "ArrowDown") next = credits - range.step;
            else if (e.key === "PageUp") next = credits + range.step * 10;
            else if (e.key === "PageDown") next = credits - range.step * 10;
            else if (e.key === "Home") next = range.min;
            else if (e.key === "End") next = range.max;
            if (next === null) return;
            e.preventDefault();
            onChange(clamp(next));
          }}
        >
          <span className="absolute start-0 top-1/2 h-[6px] w-full -translate-y-1/2 rounded-full bg-[var(--control-track)]" />
          <span
            className={cn("absolute start-0 top-1/2 h-[6px] -translate-y-1/2 rounded-full", ACCENT_BG)}
            style={{ width: `${pct}%` }}
          />
          <span
            aria-hidden="true"
            className="absolute top-1/2 size-[22px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--control-thumb)] shadow-[0_0_0_0.5px_color-mix(in_oklab,var(--foreground)_7%,transparent),0_1px_2px_color-mix(in_oklab,var(--foreground)_14%,transparent),0_2px_6px_color-mix(in_oklab,var(--foreground)_6%,transparent)] rtl:translate-x-1/2"
            style={{ insetInlineStart: `${pct}%` }}
          />
        </div>
      </div>
    </div>
  );
}

export function AddCreditsHeader({ pricing, labels }: { pricing: CreditPricing; labels: CreditTopupLabels }) {
  const perThousand = pricing.unitPrice * 1000;
  return (
    <div className="flex h-[21.9px] justify-between gap-3">
      <span className="inline-flex items-start gap-2 text-[13px] leading-[18.2px] font-medium text-foreground">
        <Plus size={16} strokeWidth={1.5} className="mt-px shrink-0 text-secondary" aria-hidden="true" />
        {labels.addCredits}
      </span>
      <span dir="ltr" className="self-end text-xs leading-[16.8px] text-muted">
        {formatMoneyShort(perThousand, pricing.currency)} {labels.perThousand}
      </span>
    </div>
  );
}

