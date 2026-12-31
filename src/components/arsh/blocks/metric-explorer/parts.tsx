import { motion, useReducedMotion } from "motion/react";
import { sparkPath } from "./geometry";
import { motionTokens, pickTransition } from "./motion";
import type { RangeDef, RangeId } from "./types";

export function TrendArrow({ up }: { up: boolean }) {
  return (
    <span
      aria-hidden="true"
      className="inline-flex size-3.5 shrink-0 transition-transform duration-240 ease-[linear(0,0.0213_2.78%,0.0739_5.56%,0.1443_8.33%,0.2235_11.11%,0.305_13.89%,0.3849_16.67%,0.4606_19.44%,0.5305_22.22%,0.594_25%,0.6508_27.78%,0.7011_30.56%,0.7452_33.33%,0.7836_36.11%,0.8168_38.89%,0.8454_41.67%,0.8699_44.44%,0.8907_47.22%,0.9084_50%,0.9234_52.78%,0.9361_55.56%,0.9467_58.33%,0.9557_61.11%,0.9632_63.89%,0.9694_66.67%,0.9747_69.44%,0.979_72.22%,0.9826_75%,0.9857_77.78%,0.9882_80.56%,0.9902_83.33%,0.992_86.11%,0.9934_88.89%,0.9946_91.67%,0.9955_94.44%,0.9963_97.22%,1)]"
      style={{ transform: up ? undefined : "rotate(90deg)" }}
    >
      <svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
        <path d="M9 6.65032C9 6.65032 15.9383 6.10759 16.9154 7.08463C17.8924 8.06167 17.3496 15 17.3496 15M16.5 7.5L6.5 17.5" />
      </svg>
    </span>
  );
}

export function ChangeText({
  up,
  children,
  className = "",
}: {
  up: boolean;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-0.5 font-medium transition-colors duration-180 ${
        up ? "text-(--me-good)" : "text-(--me-bad)"
      } ${className}`}
    >
      <TrendArrow up={up} />
      {children}
    </span>
  );
}

export function Sparkline({ values }: { values: number[] }) {
  const points = values.slice(1);
  const lo = Math.min(...points);
  const hi = Math.max(...points);
  const endY = 30 - (((points.at(-1) ?? lo) - lo) / (hi - lo || 1)) * 28;
  return (
    <span aria-hidden="true" className="relative block h-7 ps-px">
      <svg viewBox="0 0 100 32" preserveAspectRatio="none" className="h-7 w-[calc(100%-4px)] overflow-visible">
        <path
          d={sparkPath(points)}
          fill="none"
          className="stroke-(--me-accent)"
          strokeWidth={1.5}
          vectorEffect="non-scaling-stroke"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
      </svg>
      <span className="absolute size-1.5 rounded-full bg-(--me-accent)" style={{ top: endY * (28 / 32) - 3, right: 0 }} />
    </span>
  );
}

export function Segmented({
  ranges,
  value,
  onChange,
  label,
}: {
  ranges: RangeDef[];
  value: RangeId;
  onChange: (range: RangeId) => void;
  label: string;
}) {
  const reduced = useReducedMotion();
  return (
    <div role="group" aria-label={label} className="h-[38px] w-fit rounded-[14px] bg-(--me-track) p-[3px]">
      <div className="flex gap-0.5">
        {ranges.map((range) => {
          const selected = range.id === value;
          return (
            <button
              key={range.id}
              type="button"
              aria-pressed={selected}
              onClick={() => onChange(range.id)}
              className={`relative h-[30px] w-[48.8px] rounded-xl px-3 text-[13px] font-medium leading-[18.85px] tracking-[-0.065px] transition-colors duration-140 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-(--me-accent) ${
                selected ? "text-(--me-accent-strong)" : "text-(--me-muted) hover:text-foreground"
              }`}
            >
              {selected && (
                <motion.span
                  layoutId="metric-explorer-range"
                  aria-hidden="true"
                  className="absolute inset-0 rounded-xl bg-surface shadow-[0_1px_2px_color-mix(in_oklab,var(--foreground)_10%,transparent),0_0_0_0.5px_color-mix(in_oklab,var(--foreground)_5%,transparent)]"
                  transition={pickTransition(reduced, motionTokens.spring.responsive)}
                />
              )}
              <span className="relative" dir="ltr">
                {range.id}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function DigitColumn({ digit, reduced }: { digit: number; reduced: boolean | null }) {
  return (
    <span aria-hidden="true" className="relative inline-block h-[18.85px] w-[0.61em] overflow-hidden align-top">
      <motion.span
        className="absolute inset-x-0 top-0 flex flex-col"
        initial={false}
        animate={{ y: -digit * 18.85 }}
        transition={pickTransition(reduced, { duration: 0.45, ease: motionTokens.ease.enter })}
      >
        {Array.from({ length: 10 }, (_, i) => (
          <span key={i} className="h-[18.85px] leading-[18.85px]">
            {i}
          </span>
        ))}
      </motion.span>
    </span>
  );
}

/** Rolling-digit counter for the change figure, matching the reference counter. */
export function RollingText({ text }: { text: string }) {
  const reduced = useReducedMotion();
  return (
    <span className="inline-flex h-[18.85px] items-start tabular-nums" dir="ltr">
      <span className="sr-only">{text}</span>
      {[...text].map((ch, i) =>
        /\d/.test(ch) ? (
          <DigitColumn key={i} digit={Number(ch)} reduced={reduced} />
        ) : (
          <span key={i} aria-hidden="true" className={ch === " " ? "w-[0.3em]" : undefined}>
            {ch}
          </span>
        ),
      )}
    </span>
  );
}
