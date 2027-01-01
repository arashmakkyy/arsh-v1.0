import { useRef } from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "./cn";
import { Counter } from "./counter";
import { motionTokens, pickTransition } from "./motion";

export interface SliderMark {
  /** Stop index the mark sits on. */
  index: number;
  label: string;
}

interface StopSliderProps {
  label: string;
  /** Display value, e.g. "18" or "15M". */
  readout: string;
  index: number;
  stops: number;
  marks: SliderMark[];
  onChange: (index: number) => void;
}

/**
 * Discrete-stop slider: drag, click, or arrow keys move between stops.
 * The track is inset by the thumb radius so the thumb centre travels the
 * full track; marks label the plan thresholds.
 */
export function StopSlider({ label, readout, index, stops, marks, onChange }: StopSliderProps) {
  const reduced = useReducedMotion();
  const trackRef = useRef<HTMLDivElement>(null);
  const fraction = stops <= 1 ? 0 : index / (stops - 1);

  const indexFromClientX = (clientX: number) => {
    const rect = trackRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0) return index;
    const rtl = getComputedStyle(trackRef.current!).direction === "rtl";
    let ratio = (clientX - rect.left) / rect.width;
    if (rtl) ratio = 1 - ratio;
    return Math.min(stops - 1, Math.max(0, Math.round(ratio * (stops - 1))));
  };

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    onChange(indexFromClientX(event.clientX));
  };
  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.buttons > 0) onChange(indexFromClientX(event.clientX));
  };
  const onKeyDown = (event: React.KeyboardEvent) => {
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
    const forward = rtl ? "ArrowLeft" : "ArrowRight";
    const back = rtl ? "ArrowRight" : "ArrowLeft";
    let next: number | null = null;
    if (event.key === forward || event.key === "ArrowUp") next = index + 1;
    else if (event.key === back || event.key === "ArrowDown") next = index - 1;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = stops - 1;
    else if (event.key === "PageUp") next = index + 5;
    else if (event.key === "PageDown") next = index - 5;
    if (next !== null) {
      event.preventDefault();
      onChange(Math.min(stops - 1, Math.max(0, next)));
    }
  };

  return (
    <div className="grid text-[13px] leading-[18.2px] tracking-[-0.13px]">
      <div className="flex items-center justify-between gap-4">
        <span className="font-medium text-foreground">
          <bdi>{label}</bdi>
        </span>
        <Counter text={readout} className="shrink-0 text-secondary" />
      </div>
      <div
        ref={trackRef}
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={stops - 1}
        aria-valuenow={index}
        aria-valuetext={readout}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onKeyDown={onKeyDown}
        className="relative mx-[11px] h-10 cursor-pointer touch-none rounded-full outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-outline)]"
      >
        <div className="absolute inset-x-0 top-[17px] h-1.5 rounded-full bg-control-track" />
        <motion.div
          className="absolute start-0 top-[17px] h-1.5 rounded-full bg-control-fill"
          initial={false}
          animate={{ width: `${fraction * 100}%` }}
          transition={pickTransition(reduced, motionTokens.spring.smooth)}
        />
        {marks.map((mark) => (
          <span
            key={mark.label}
            aria-hidden="true"
            className="absolute top-[18px] size-1 -translate-x-1/2 rounded-full bg-foreground/30 rtl:translate-x-1/2"
            style={{ insetInlineStart: `${(mark.index / (stops - 1)) * 100}%` }}
          />
        ))}
        <motion.span
          aria-hidden="true"
          className="absolute top-1/2 size-[22px] rounded-full bg-control-thumb shadow-[var(--control-thumb-shadow)]"
          initial={false}
          animate={{ insetInlineStart: `${fraction * 100}%` }}
          transition={pickTransition(reduced, motionTokens.spring.smooth)}
          style={{ translate: "-50% -50%" }}
        />
      </div>
      <div aria-hidden="true" className="relative mx-[11px] -mt-1 h-5 text-xs leading-[16.8px]">
        {marks.map((mark) => (
          <span
            key={mark.label}
            className={cn(
              "absolute -translate-x-1/2 rtl:translate-x-1/2",
              index >= mark.index ? "text-secondary" : "text-muted",
            )}
            style={{ insetInlineStart: `${(mark.index / (stops - 1)) * 100}%` }}
          >
            <bdi>{mark.label}</bdi>
          </span>
        ))}
      </div>
    </div>
  );
}

interface SegmentedProps {
  label: string;
  options: Array<{ value: string; label: string }>;
  value: string;
  onChange: (value: string) => void;
}

export function Segmented({ label, options, value, onChange }: SegmentedProps) {
  const reduced = useReducedMotion();
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className="flex h-10 shrink-0 rounded-[14px] border border-border bg-surface-muted p-[3px]"
    >
      <div className="flex gap-[2px]">
        {options.map((option) => {
          const selected = option.value === value;
          return (
            <button
              key={option.value}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => onChange(option.value)}
              className={cn(
                "relative h-8 rounded-[10px] px-3 text-[13px] font-medium leading-[18.2px] tracking-[-0.15px] outline-none transition-colors focus-visible:ring-2 focus-visible:ring-[var(--focus-outline)]",
                selected ? "text-foreground" : "text-muted hover:text-secondary",
              )}
            >
              {selected && (
                <motion.span
                  layoutId="usage-pricing-billing-selection"
                  className="absolute inset-0 rounded-[10px] border border-border bg-surface shadow-[var(--shadow-resting)]"
                  transition={pickTransition(reduced, motionTokens.spring.snappy)}
                />
              )}
              <span className="relative">
                <bdi>{option.label}</bdi>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
