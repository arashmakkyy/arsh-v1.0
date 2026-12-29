import { useEffect, useRef } from "react";
import { ArrowUpRight } from "lucide-react";
import { animate, motion, useReducedMotion } from "motion/react";
import { motionTokens, pickTransition } from "./motion";
import type { CohortRetentionLabels } from "./types";

export const ACCENT_TEXT =
  "text-accent dark:text-[oklch(from_var(--accent)_calc(max(l,min(l+0.14,0.72)))_c_h)]";
const SUCCESS_TEXT = "text-[oklch(from_var(--success)_l_calc(c*1.3)_calc(h-12))]";
const DANGER_TEXT = "text-[oklch(from_var(--danger)_l_calc(c*1.15)_calc(h+15))]";

/** Discrete retention wash buckets, as accent mix percentages. */
export const BUCKETS = [8, 18, 32, 48, 66, 86];
export function bucketMix(value: number): number {
  if (value < 20) return BUCKETS[0]!;
  if (value < 35) return BUCKETS[1]!;
  if (value < 50) return BUCKETS[2]!;
  if (value < 65) return BUCKETS[3]!;
  if (value < 80) return BUCKETS[4]!;
  return BUCKETS[5]!;
}
export const wash = (value: number) =>
  `color-mix(in oklab, var(--accent) ${bucketMix(value)}%, var(--surface))`;

export function Segmented<T extends string>({
  options,
  value,
  onChange,
  label,
  layoutId,
}: {
  options: { id: T; label: string }[];
  value: T;
  onChange: (id: T) => void;
  label: string;
  layoutId: string;
}) {
  const reduced = useReducedMotion();
  return (
    <div
      role="group"
      aria-label={label}
      className="flex w-fit gap-[2px] rounded-[14px] border border-border bg-surface-muted p-[3px]"
      onKeyDown={(e) => {
        if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
        const i = options.findIndex((o) => o.id === value);
        const rtl = document.documentElement.dir === "rtl";
        const step = (e.key === "ArrowRight" ? 1 : -1) * (rtl ? -1 : 1);
        const next = options[i + step];
        if (next) {
          e.preventDefault();
          onChange(next.id);
          (e.currentTarget.children[i + step] as HTMLElement)?.focus();
        }
      }}
    >
      {options.map((option) => {
        const selected = option.id === value;
        return (
          <button
            key={option.id}
            type="button"
            aria-pressed={selected}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(option.id)}
            className={`relative h-[30px] cursor-pointer rounded-[10px] px-3 text-[13px] font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
              selected ? ACCENT_TEXT : "text-muted hover:text-foreground"
            }`}
          >
            {selected && (
              <motion.span
                layoutId={layoutId}
                transition={pickTransition(reduced, motionTokens.spring.responsive)}
                className="absolute inset-0 rounded-[10px] border border-border bg-surface"
              />
            )}
            <span className="relative z-10">
              <bdi>{option.label}</bdi>
            </span>
          </button>
        );
      })}
    </div>
  );
}

/** Rolling headline figure; jumps instantly under reduced motion. */
export function Counter({ value, format }: { value: number; format: (n: number) => string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const previous = useRef(value);
  const reduced = useReducedMotion();
  useEffect(() => {
    const from = previous.current;
    previous.current = value;
    if (!ref.current) return;
    if (reduced || from === value) {
      ref.current.textContent = format(value);
      return;
    }
    const controls = animate(from, value, {
      duration: 0.55,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (n) => {
        if (ref.current) ref.current.textContent = format(n);
      },
    });
    return () => controls.stop();
  }, [value, format, reduced]);
  return (
    <span ref={ref} className="tabular-nums">
      {format(value)}
    </span>
  );
}

export function Delta({ value, labels }: { value: number; labels: CohortRetentionLabels }) {
  const positive = value >= 0;
  return (
    <span className="flex flex-wrap items-center gap-x-1 text-xs leading-[1.45]">
      <span className={`flex items-center gap-[2px] font-medium tabular-nums ${positive ? SUCCESS_TEXT : DANGER_TEXT}`}>
        <ArrowUpRight size={12} strokeWidth={1.6} className={positive ? "" : "rotate-90"} aria-hidden />
        <bdi dir="ltr">{`${positive ? "+" : "−"}${Math.abs(value).toFixed(1)} ${labels.pts}`}</bdi>
      </span>
      <span className="text-muted">
        <bdi>{labels.deltaContext}</bdi>
      </span>
    </span>
  );
}

export function HeatLegend({ labels }: { labels: CohortRetentionLabels }) {
  return (
    <div role="img" aria-label={labels.retainedLegend} className="flex items-start gap-3">
      <span className="pt-[1px] text-xs leading-none font-normal text-secondary">
        <bdi>{labels.retainedLegend}</bdi>
      </span>
      <span aria-hidden className="flex flex-col">
        <span className="flex gap-[2px]">
          {BUCKETS.map((mix, i) => (
            <span
              key={mix}
              className={`h-2 w-7 ${i === 0 ? "rounded-s-[4px] rounded-e-[2px]" : i === BUCKETS.length - 1 ? "rounded-s-[2px] rounded-e-[4px]" : "rounded-[2px]"}`}
              style={{ background: `color-mix(in oklab, var(--accent) ${mix}%, var(--surface))` }}
            />
          ))}
        </span>
        <span className="relative mt-1 h-3 text-[11px] leading-none text-muted tabular-nums">
          {[20, 35, 50, 65, 80].map((tick, i) => (
            <span key={tick} className="absolute -translate-x-1/2 rtl:translate-x-1/2" style={{ insetInlineStart: `${(i + 1) * 30 - 1}px` }}>
              {tick}
            </span>
          ))}
        </span>
      </span>
    </div>
  );
}

export function CurveLegend({ labels }: { labels: CohortRetentionLabels }) {
  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs leading-[1.45] text-secondary">
      <span className="flex items-center gap-2">
        <span aria-hidden className="h-[2px] w-4 rounded-full bg-accent" />
        <bdi>{labels.averageLegend}</bdi>
      </span>
      <span className="flex items-center gap-2">
        <span aria-hidden className="h-px w-4 bg-muted" />
        <bdi>{labels.cohortLegend}</bdi>
      </span>
    </div>
  );
}
