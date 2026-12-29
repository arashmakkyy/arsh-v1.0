import { useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";
import { BackButton, NextButton } from "./shared";
import {
  dayOfMonth, formatLongDate, isFirstOfMonth, monthShort, weekdayShort,
} from "./dates";
import type { BookingPillLabels } from "./types";

const CELL = 52;

export function DateFace(props: {
  dates: string[];
  index: number;
  unavailable: ReadonlySet<string>;
  labels: BookingPillLabels;
  onIndex: (index: number) => void;
  onBack: () => void;
  onNext: () => void;
}) {
  const reduced = useReducedMotion();
  const [dragX, setDragX] = useState<number | null>(null);
  const drag = useRef<{ startX: number; moved: boolean } | null>(null);
  const selected = props.dates[props.index] ?? props.dates[0] ?? "";
  const rtl = typeof document !== "undefined" && document.documentElement.dir === "rtl";
  const clamp = (i: number) => Math.min(props.dates.length - 1, Math.max(0, i));

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    drag.current = { startX: e.clientX, moved: false };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!drag.current) return;
    const dx = e.clientX - drag.current.startX;
    if (Math.abs(dx) > 3) drag.current.moved = true;
    const limit = CELL * 0.6;
    const rubber = (v: number, edge: boolean) =>
      edge ? Math.sign(v) * (limit + (Math.abs(v) - limit) * 0.35) : v;
    const atStart = props.index === 0 && dx > limit;
    const atEnd = props.index === props.dates.length - 1 && dx < -limit;
    setDragX(atStart || atEnd ? rubber(dx, true) : dx);
  };
  const onPointerUp = () => {
    if (drag.current?.moved && dragX !== null) {
      props.onIndex(clamp(props.index - Math.round(dragX / CELL)));
    }
    drag.current = null;
    setDragX(null);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
    const forward = rtl ? -1 : 1;
    const moves: Record<string, number> = {
      ArrowRight: forward, ArrowLeft: -forward, ArrowDown: 1, ArrowUp: -1,
      PageDown: 7, PageUp: -7,
    };
    if (e.key === "Enter") { e.preventDefault(); props.onNext(); return; }
    if (e.key === "Home") { e.preventDefault(); props.onIndex(0); return; }
    if (e.key === "End") { e.preventDefault(); props.onIndex(props.dates.length - 1); return; }
    const delta = moves[e.key];
    if (delta !== undefined) { e.preventDefault(); props.onIndex(clamp(props.index + delta)); }
  };

  return (
    <div className="w-[420px] max-w-[calc(100cqw-24px)] p-2">
      <div className="relative flex h-11 items-center justify-between">
        <BackButton label={props.labels.backToPartySize} onClick={props.onBack} />
        <span className="pointer-events-none absolute inset-x-0 text-center text-sm font-medium">
          {formatLongDate(selected)}
        </span>
        <NextButton label={props.labels.nextChooseTime} onClick={props.onNext} />
      </div>
      <div
        role="slider"
        tabIndex={0}
        aria-label={props.labels.date}
        aria-valuemin={0}
        aria-valuemax={props.dates.length - 1}
        aria-valuenow={props.index}
        aria-valuetext={formatLongDate(selected)}
        onKeyDown={onKeyDown}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        className="relative mt-1 h-[60px] cursor-grab touch-pan-y select-none overflow-hidden rounded-[20px] [mask-image:linear-gradient(to_right,transparent,black_28px,black_calc(100%-28px),transparent)] outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent active:cursor-grabbing"
      >
        <motion.div
          className="absolute top-0 flex"
          style={{ insetInlineStart: "50%" }}
          animate={{ x: (rtl ? 1 : -1) * (props.index * CELL + CELL / 2) + (dragX ?? 0) }}
          transition={
            dragX !== null || reduced
              ? { duration: 0 }
              : pickTransition(reduced, motionTokens.spring.responsive)
          }
        >
          {props.dates.map((date, i) => {
            const active = i === props.index;
            const off = props.unavailable.has(date);
            return (
              <button
                key={date}
                type="button"
                tabIndex={-1}
                aria-hidden
                onClick={() => { if (!drag.current?.moved) props.onIndex(i); }}
                className="relative flex h-[60px] w-[52px] flex-none flex-col items-center justify-center gap-[2px]"
              >
                {active ? (
                  <motion.span
                    layoutId="booking-pill-date-cell"
                    transition={pickTransition(reduced, motionTokens.spring.responsive)}
                    className="absolute inset-x-0 top-1 h-[52px] rounded-2xl bg-accent"
                  />
                ) : null}
                <span
                  className={`relative text-xs leading-none ${
                    active ? "text-white/80" : "text-[var(--text-muted)]"
                  }`}
                >
                  {isFirstOfMonth(date) ? monthShort(date) : weekdayShort(date)}
                </span>
                <span
                  className={`relative text-[15px] font-medium leading-[17px] tabular-nums ${
                    active
                      ? "text-white"
                      : off
                        ? "text-[var(--text-muted)] line-through decoration-1"
                        : "text-foreground"
                  }`}
                >
                  {dayOfMonth(date)}
                </span>
              </button>
            );
          })}
        </motion.div>
      </div>
    </div>
  );
}
