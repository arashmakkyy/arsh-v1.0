import { useRef } from "react";
import { motion, useReducedMotion } from "motion/react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";
import { BackButton, PrimaryButton, focusRing } from "./shared";
import { formatLongDate, formatShortDate, formatTime } from "./dates";
import type { BookingPillLabels } from "./types";

export function TimeFace(props: {
  date: string;
  partySize: number;
  times: string[];
  available: ReadonlySet<string>;
  selected: string | null;
  hourCycle: 12 | 24;
  narrow: boolean;
  labels: BookingPillLabels;
  onSelect: (time: string) => void;
  onBack: () => void;
  onNext: () => void;
}) {
  const reduced = useReducedMotion();
  const gridRef = useRef<HTMLDivElement>(null);
  const free = props.times.filter((t) => props.available.has(t));
  const { labels } = props;

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (!props.selected) return;
    const i = free.indexOf(props.selected);
    const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
    const step: Record<string, number> = {
      ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1, ArrowDown: 4, ArrowUp: -4,
    };
    let next: string | undefined;
    if (e.key === "Home") next = free[0];
    else if (e.key === "End") next = free[free.length - 1];
    else if (step[e.key] !== undefined) {
      next = free[Math.min(free.length - 1, Math.max(0, i + (step[e.key] ?? 0)))];
    }
    if (next) {
      e.preventDefault();
      props.onSelect(next);
      gridRef.current
        ?.querySelector<HTMLButtonElement>(`[data-time="${next}"]`)
        ?.focus();
    }
  };

  return (
    <div className="w-[360px] max-w-[calc(100cqw-24px)] p-2.5">
      <div className="relative flex h-11 items-start">
        <BackButton label={labels.backToDates} onClick={props.onBack} />
        <div className="pointer-events-none absolute inset-x-0 pt-[3px] text-center">
          <div className="text-sm font-medium leading-[17px]">
            {props.narrow ? formatShortDate(props.date) : formatLongDate(props.date)}
          </div>
          <div className="text-[13px] text-muted">
            {props.partySize} {props.partySize === 1 ? labels.guest : labels.guests}
            {" · "}
            {free.length} {labels.free}
          </div>
        </div>
      </div>
      <div
        ref={gridRef}
        role="radiogroup"
        aria-label={labels.time}
        onKeyDown={onKeyDown}
        className="mt-2.5 grid grid-cols-4 gap-1.5"
      >
        {props.times.map((time) => {
          const isFree = props.available.has(time);
          const active = props.selected === time;
          return (
            <button
              key={time}
              type="button"
              role="radio"
              data-time={time}
              aria-checked={active}
              aria-disabled={!isFree}
              disabled={!isFree}
              tabIndex={active || (!props.selected && time === free[0]) ? 0 : -1}
              onClick={() => props.onSelect(time)}
              className={`relative h-10 rounded-[14px] text-[13px] font-medium tabular-nums transition-colors ${focusRing} ${
                active
                  ? "text-white"
                  : isFree
                    ? "cursor-pointer text-foreground shadow-[inset_0_0_0_1px_var(--border)] hover:bg-surface-muted"
                    : "cursor-default text-[var(--text-muted)] line-through decoration-1 shadow-[inset_0_0_0_1px_var(--border-subtle)]"
              }`}
            >
              {active ? (
                <motion.span
                  layoutId="booking-pill-time-cell"
                  transition={pickTransition(reduced, motionTokens.spring.responsive)}
                  className="absolute inset-0 rounded-[14px] bg-accent"
                />
              ) : null}
              <span className="relative">{formatTime(time, props.hourCycle)}</span>
            </button>
          );
        })}
      </div>
      <div className="mt-3 flex">
        <PrimaryButton onClick={props.onNext} disabled={!props.selected}>
          {labels.reviewBooking}
        </PrimaryButton>
      </div>
    </div>
  );
}
