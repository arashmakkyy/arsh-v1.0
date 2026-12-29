import { motion, useReducedMotion } from "motion/react";
import { useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";
import { clamp, isRtl, rubberBand } from "./types";

const SEGMENTS = 28;

interface MeterProps {
  label: string;
  icon: ReactNode;
  value: number;
  min: number;
  max: number;
  step: number;
  valueText: string;
  trailing?: ReactNode;
  onChange: (value: number) => void;
}

/**
 * Segmented level meter. Drags follow the pointer 1:1 from the grab point
 * with rubber-banded edges; a tap without a drag jumps to that spot.
 */
export function Meter({ label, icon, value, min, max, step, valueText, trailing, onChange }: MeterProps) {
  const reduced = useReducedMotion();
  const trackRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{ startX: number; startValue: number; moved: boolean } | null>(null);
  const [held, setHeld] = useState(false);
  const [display, setDisplay] = useState<number | null>(null);
  const shown = display ?? value;
  const fraction = clamp((shown - min) / (max - min), -0.06, 1.06);

  const commit = (next: number) => {
    const snapped = clamp(Math.round(next / step) * step, min, max);
    if (snapped !== value) onChange(snapped);
    return snapped;
  };

  const valueAt = (clientX: number) => {
    const rect = trackRef.current?.getBoundingClientRect();
    if (!rect) return value;
    const ratio = isRtl(trackRef.current)
      ? (rect.right - clientX) / rect.width
      : (clientX - rect.left) / rect.width;
    return min + ratio * (max - min);
  };

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 && event.pointerType === "mouse") return;
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = { startX: event.clientX, startValue: value, moved: false };
    setHeld(true);
  };

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    const rect = trackRef.current?.getBoundingClientRect();
    if (!drag || !rect) return;
    const dx = event.clientX - drag.startX;
    if (Math.abs(dx) > 3) drag.moved = true;
    if (!drag.moved) return;
    const direction = isRtl(trackRef.current) ? -1 : 1;
    const raw = drag.startValue + (direction * dx * (max - min)) / rect.width;
    setDisplay(rubberBand(raw, min, max));
    commit(raw);
  };

  const endDrag = (event: PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    dragRef.current = null;
    setHeld(false);
    setDisplay(null);
    if (drag && !drag.moved) commit(valueAt(event.clientX));
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const rtl = isRtl(trackRef.current);
    const forward = rtl ? "ArrowLeft" : "ArrowRight";
    const backward = rtl ? "ArrowRight" : "ArrowLeft";
    let next: number | null = null;
    if (event.key === forward || event.key === "ArrowUp") next = value + step;
    else if (event.key === backward || event.key === "ArrowDown") next = value - step;
    else if (event.key === "PageUp") next = value + step * 4;
    else if (event.key === "PageDown") next = value - step * 4;
    else if (event.key === "Home") next = min;
    else if (event.key === "End") next = max;
    if (next === null) return;
    event.preventDefault();
    commit(next);
  };

  const segments = (filled: boolean) => (
    <span aria-hidden className="flex h-full w-full gap-[3px]">
      {Array.from({ length: SEGMENTS }, (_, i) => (
        <span
          key={i}
          className={`h-full flex-1 rounded-[2px] ${
            filled
              ? "bg-accent"
              : "bg-[color-mix(in_oklab,var(--foreground)_11%,transparent)]"
          }`}
        />
      ))}
    </span>
  );

  return (
    <div className="flex flex-col gap-2">
      <div className="flex h-[19px] items-center gap-2 text-secondary">
        <span className="inline-flex size-4 shrink-0 items-center justify-center text-foreground">
          {icon}
        </span>
        <span className="flex-1 truncate text-[13px] leading-[19px] text-foreground">{label}</span>
        {trailing}
        <span className="text-xs leading-[17px] tabular-nums">{valueText}</span>
      </div>
      <div
        ref={trackRef}
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={Math.round(value)}
        aria-valuetext={valueText}
        aria-orientation="horizontal"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onKeyDown={onKeyDown}
        className="relative h-[30px] cursor-pointer touch-pan-y rounded-[4px] outline-none [container-type:inline-size] focus-visible:ring-2 focus-visible:ring-accent/50"
      >
        <motion.span
          className="absolute inset-0 block origin-center"
          animate={{ scaleY: held && !reduced ? 1.12 : 1 }}
          transition={pickTransition(reduced, motionTokens.spring.responsive)}
        >
          {segments(false)}
          <span
            className="absolute start-0 top-0 block h-full overflow-hidden"
            style={{ width: `${Math.max(0, fraction * 100)}%` }}
          >
            <span className="block h-full w-[100cqw]">{segments(true)}</span>
          </span>
        </motion.span>
      </div>
    </div>
  );
}
