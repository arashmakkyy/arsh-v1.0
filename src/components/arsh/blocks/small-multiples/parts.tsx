import { useRef } from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "./cn";
import { formatGrowth } from "./data";
import { motionTokens, pickTransition } from "./motion";

export interface SegmentOption<T extends string> {
  value: T;
  label: string;
}

/** Segmented control with a gliding selection pill and roving tabindex. */
export function Segmented<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: Array<SegmentOption<T>>;
  value: T;
  onChange: (value: T) => void;
}) {
  const reduced = useReducedMotion();
  const refs = useRef<Array<HTMLButtonElement | null>>([]);
  const move = (from: number, delta: number) => {
    const next = (from + delta + options.length) % options.length;
    onChange(options[next]!.value);
    refs.current[next]?.focus();
  };
  return (
    <div
      role="group"
      aria-label={label}
      className="flex h-[38px] shrink-0 gap-[2px] rounded-[14px] border border-border bg-surface-muted p-[3px]"
    >
      {options.map((option, i) => {
        const selected = option.value === value;
        return (
          <button
            key={option.value}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            aria-pressed={selected}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(option.value)}
            onKeyDown={(e) => {
              const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
              if (e.key === "ArrowRight") move(i, rtl ? -1 : 1);
              else if (e.key === "ArrowLeft") move(i, rtl ? 1 : -1);
              else if (e.key === "Home") move(i, -i);
              else if (e.key === "End") move(i, options.length - 1 - i);
              else return;
              e.preventDefault();
            }}
            className={cn(
              "relative h-[30px] cursor-pointer rounded-[10px] px-3 text-[13px] leading-[18.85px] font-medium tracking-[-0.065px] whitespace-nowrap transition-colors duration-140",
              "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--sm-accent)",
              selected ? "text-(--sm-accent-ink)" : "text-(--sm-muted) hover:text-foreground",
            )}
          >
            {selected ? (
              <motion.span
                layoutId={`sm-selection-${label}`}
                aria-hidden="true"
                transition={pickTransition(reduced, motionTokens.spring.responsive)}
                className="absolute inset-0 rounded-[10px] border border-border bg-surface"
              />
            ) : null}
            <span className="relative">{option.label}</span>
          </button>
        );
      })}
    </div>
  );
}

/** Labelled switch; the whole row is the button. */
export function DimSwitch({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label="Dim flat trends"
      onClick={() => onChange(!checked)}
      className="flex min-h-[38px] shrink-0 cursor-pointer items-center gap-3 rounded-[10px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--sm-accent)"
    >
      <span
        aria-hidden="true"
        className={cn(
          "flex h-[24px] w-[42px] shrink-0 rounded-full p-[3px] transition-colors duration-140",
          checked ? "bg-(--sm-accent)" : "bg-(--control-track)",
        )}
      >
        <span
          className={cn(
            "h-[18px] w-[18px] rounded-full bg-(--control-thumb) shadow-(--control-thumb-shadow) transition-transform duration-180 ease-[cubic-bezier(0.22,1,0.36,1)]",
            checked && "translate-x-[18px]",
          )}
        />
      </span>
      <span>Dim flat trends</span>
    </button>
  );
}

function TrendIcon({ direction }: { direction: "up" | "down" | "flat" }) {
  if (direction === "flat") {
    return (
      <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" className="shrink-0 text-(--sm-muted)">
        <path d="M5 12h14" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg
      viewBox="0 0 24 24"
      width="14"
      height="14"
      aria-hidden="true"
      className={cn("shrink-0", direction === "up" ? "text-(--sm-good)" : "text-(--sm-bad)")}
    >
      <path
        d={
          direction === "up"
            ? "M9 6.65032C9 6.65032 15.9383 6.10759 16.9154 7.08463C17.8924 8.06167 17.3496 15 17.3496 15M16.5 7.5L6.5 17.5"
            : "M9 17.3497C9 17.3497 15.9383 17.8924 16.9154 16.9154C17.8924 15.9383 17.3496 9 17.3496 9M16.5 16.5L6.5 6.5"
        }
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Growth line under a panel heading: arrow, signed percent, compare label. */
export function TrendLine({
  growth,
  flat,
  compareLabel,
}: {
  growth: number;
  flat: boolean;
  compareLabel: string;
}) {
  const direction = flat ? "flat" : growth >= 0 ? "up" : "down";
  const word = flat ? "Flat trend" : growth >= 0 ? "Up" : "Down";
  return (
    <p className="flex items-center gap-1 overflow-hidden text-[12px] leading-[17.4px] whitespace-nowrap">
      <TrendIcon direction={direction} />
      {flat ? (
        <span aria-hidden="true" dir="ltr" className="text-(--sm-muted)">
          Flat {formatGrowth(growth)}
        </span>
      ) : (
        <>
          <span
            aria-hidden="true"
            dir="ltr"
            className={cn("min-w-[46.6px] shrink-0", direction === "up" ? "text-(--sm-good)" : "text-(--sm-bad)")}
          >
            {formatGrowth(growth)}
          </span>
          <span aria-hidden="true" dir="ltr" className="truncate text-(--sm-muted)">
            vs {compareLabel}
          </span>
        </>
      )}
      <span className="sr-only">
        {word}, {formatGrowth(growth)} vs {compareLabel}
      </span>
    </p>
  );
}

/** Readout legend: region line against the dashed all-regions ghost. */
export function Legend() {
  return (
    <p className="ms-auto flex flex-wrap gap-x-4 gap-y-1 text-[12px] leading-[17.4px] text-(--sm-muted) @max-[559px]:ms-0 @max-[559px]:basis-full">
      <span className="flex items-center gap-[6px]">
        <span aria-hidden="true" className="w-[14px] rounded-[1px] border-t-2 border-(--sm-accent)" />
        Region
      </span>
      <span className="flex items-center gap-[6px]">
        <span
          aria-hidden="true"
          className="w-[14px] border-t border-dashed border-(--sm-muted) opacity-70"
        />
        All regions, scaled to fit
      </span>
    </p>
  );
}

/** Readout row: current period, total across series, and the legend. */
export function Readout({
  periodLabel,
  stateLabel,
  totalLabel,
}: {
  periodLabel: string;
  stateLabel: string;
  totalLabel: string;
}) {
  return (
    <div className="flex flex-wrap items-baseline gap-x-5 gap-y-1 px-4 pt-4 pb-3 @min-[560px]:px-6 @min-[560px]:pt-5 @min-[560px]:pb-4">
      <p className="flex items-baseline gap-2">
        <span className="min-w-[112px] text-[15px] leading-[21.75px] font-medium tracking-[-0.075px] @max-[559px]:text-[14px] @max-[559px]:leading-[20.3px] @min-[560px]:min-w-[142.5px]">
          {periodLabel}
        </span>
        <span className="min-w-[54px] text-[12px] leading-[17.4px] text-(--sm-muted)">{stateLabel}</span>
      </p>
      <p className="flex items-baseline gap-[6px] @max-[559px]:ms-auto">
        <span className="text-(--sm-muted)">Total</span>
        <span className="font-medium tabular-nums">
          <bdi dir="ltr">{totalLabel}</bdi>
        </span>
      </p>
      <Legend />
    </div>
  );
}
