import { ArrowDownRight, ArrowRight, ArrowUpRight } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { areaPath, changeTone, formatChange, linePath, resample } from "./geometry";
import { motionTokens, pickTransition } from "./motion";
import type { Kpi } from "./types";

/** Rolling digit counter: glyphs roll in place, never overshoot. */
export function Rolling({
  text,
  className = "",
  slotClass = "w-[0.645em]",
}: {
  text: string;
  className?: string;
  slotClass?: string;
}) {
  const reduced = useReducedMotion();
  return (
    <span className={`relative inline-flex align-baseline ${className}`} dir="ltr">
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className="inline-flex">
        {text.split("").map((ch, i) =>
          /\d/.test(ch) ? (
            <span
              key={i}
              className={`relative inline-block h-[1.1em] ${slotClass} overflow-hidden text-center leading-[1.1]`}
            >
              <motion.span
                className="flex flex-col"
                initial={false}
                animate={{ y: `-${Number(ch) * 1.1}em` }}
                transition={pickTransition(reduced, { ...motionTokens.spring.gentle, delay: 0.08 })}
              >
                {Array.from({ length: 10 }, (_, d) => (
                  <span key={d} className="leading-[1.1]">
                    {d}
                  </span>
                ))}
              </motion.span>
            </span>
          ) : (
            <span key={i} className="leading-[1.1]">
              {ch}
            </span>
          ),
        )}
      </span>
    </span>
  );
}

const TONE_CLASS = {
  good: "text-(--kd-good) border-[color-mix(in_oklab,var(--kd-good)_18%,var(--surface))] bg-[color-mix(in_oklab,var(--kd-good)_7%,var(--surface))]",
  bad: "text-(--kd-bad) border-[color-mix(in_oklab,var(--kd-bad)_18%,var(--surface))] bg-[color-mix(in_oklab,var(--kd-bad)_7%,var(--surface))]",
  flat: "text-(--kd-label) border-[color-mix(in_oklab,var(--foreground)_13%,var(--surface))] bg-[color-mix(in_oklab,var(--foreground)_5%,var(--surface))]",
} as const;

export function ChangeBadge({ kpi, change }: { kpi: Kpi; change: number }) {
  const tone = changeTone(kpi, change);
  const rounded = Math.round(change * 10) / 10;
  const Icon = rounded > 0 ? ArrowUpRight : rounded < 0 ? ArrowDownRight : ArrowRight;
  return (
    <span
      className={`inline-flex h-[22px] shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 text-[12px] leading-4 font-medium ${TONE_CLASS[tone]}`}
    >
      <Icon size={13} strokeWidth={1.5} aria-hidden="true" />
      <Rolling text={formatChange(kpi, change)} />
    </span>
  );
}

export interface SegmentOption {
  value: string;
  label: string;
}

export function Segmented({
  options,
  value,
  onChange,
  ariaLabel,
  layoutId,
  className = "",
}: {
  options: SegmentOption[];
  value: string;
  onChange: (value: string) => void;
  ariaLabel: string;
  layoutId: string;
  className?: string;
}) {
  const reduced = useReducedMotion();
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className={`rounded-[14px] border border-border bg-surface-muted ${className}`}
    >
      <div className="relative flex gap-0.5 p-[3px]">
        {options.map((opt) => {
          const active = opt.value === value;
          return (
            <button
              key={opt.value}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(opt.value)}
              className={`relative h-6 flex-1 rounded-[10px] px-3 text-[12px] leading-[17.4px] font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-(--kd-accent) ${
                active ? "text-(--kd-accent)" : "text-(--kd-muted) hover:text-foreground"
              }`}
            >
              {active && (
                <motion.span
                  layoutId={layoutId}
                  aria-hidden="true"
                  className="absolute inset-0 rounded-[10px] border border-border bg-surface"
                  transition={pickTransition(reduced, motionTokens.spring.snappy)}
                />
              )}
              <span className="relative">{opt.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function Sparkline({ values }: { values: number[] }) {
  const reduced = useReducedMotion();
  const pts = resample(values, 40);
  const min = Math.min(...pts);
  const max = Math.max(...pts);
  const span = max - min || 1;
  const points = pts.map((v, i) => ({
    x: (i / (pts.length - 1)) * 100,
    y: 2 + (1 - (v - min) / span) * 28,
  }));
  const transition = pickTransition(reduced, {
    duration: motionTokens.duration.considered,
    ease: motionTokens.ease.inOut,
  });
  return (
    <svg
      viewBox="0 0 100 32"
      preserveAspectRatio="none"
      aria-hidden="true"
      className="h-11 w-full pt-3 @min-[520px]:h-auto"
    >
      <motion.path
        initial={false}
        animate={{ d: areaPath(points, 32) }}
        transition={transition}
        className="fill-[color-mix(in_oklab,var(--kd-accent)_10%,transparent)]"
      />
      <motion.path
        initial={false}
        animate={{ d: linePath(points) }}
        transition={transition}
        fill="none"
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
        className="stroke-(--kd-accent)"
      />
    </svg>
  );
}
