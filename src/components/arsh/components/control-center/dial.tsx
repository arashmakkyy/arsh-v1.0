import { motion, useReducedMotion } from "motion/react";
import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";
import { clamp, rubberBand } from "./types";

export const DIAL_MIN = 5;
export const DIAL_MAX = 120;
const SIZE = 164;
const CENTER = SIZE / 2;
const RADIUS = 77;

interface DialProps {
  minutes: number;
  untilText: string;
  onChange: (minutes: number) => void;
}

/**
 * Session duration dial: minutes count as the knob travels, keep counting
 * across twelve o'clock, resist past 5/120, and snap to 5 on release.
 */
export function Dial({ minutes, untilText, onChange }: DialProps) {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{ lastAngle: number; total: number } | null>(null);
  const [display, setDisplay] = useState<number | null>(null);
  const shown = display ?? minutes;
  const angle = (shown / DIAL_MAX) * 360;
  const knobX = CENTER + RADIUS * Math.sin((angle * Math.PI) / 180);
  const knobY = CENTER - RADIUS * Math.cos((angle * Math.PI) / 180);
  const arcLength = 2 * Math.PI * RADIUS;

  const pointerAngle = (event: PointerEvent<HTMLDivElement>) => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return 0;
    const x = event.clientX - (rect.left + rect.width / 2);
    const y = event.clientY - (rect.top + rect.height / 2);
    return (Math.atan2(x, -y) * 180) / Math.PI;
  };

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 && event.pointerType === "mouse") return;
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = { lastAngle: pointerAngle(event), total: minutes * 3 };
  };

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag) return;
    const current = pointerAngle(event);
    let delta = current - drag.lastAngle;
    if (delta > 180) delta -= 360;
    if (delta < -180) delta += 360;
    drag.lastAngle = current;
    drag.total += delta;
    const raw = drag.total / 3;
    setDisplay(rubberBand(raw, DIAL_MIN, DIAL_MAX, 0.25));
    onChange(clamp(Math.round(raw), DIAL_MIN, DIAL_MAX));
  };

  const endDrag = () => {
    if (!dragRef.current) return;
    dragRef.current = null;
    setDisplay(null);
    onChange(clamp(Math.round(minutes / 5) * 5, DIAL_MIN, DIAL_MAX));
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    let next: number | null = null;
    if (event.key === "ArrowRight" || event.key === "ArrowUp") next = minutes + 5;
    else if (event.key === "ArrowLeft" || event.key === "ArrowDown") next = minutes - 5;
    else if (event.key === "PageUp") next = minutes + 15;
    else if (event.key === "PageDown") next = minutes - 15;
    else if (event.key === "Home") next = DIAL_MIN;
    else if (event.key === "End") next = DIAL_MAX;
    if (next === null) return;
    event.preventDefault();
    onChange(clamp(next, DIAL_MIN, DIAL_MAX));
  };

  return (
    <div
      ref={ref}
      dir="ltr"
      role="slider"
      tabIndex={0}
      aria-label="Session length"
      aria-valuemin={DIAL_MIN}
      aria-valuemax={DIAL_MAX}
      aria-valuenow={Math.round(minutes)}
      aria-valuetext={`${Math.round(minutes)} minutes, until ${untilText.replace(/^Until /, "")}`}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onKeyDown={onKeyDown}
      className="relative mx-auto size-[164px] shrink-0 cursor-grab touch-none rounded-full outline-none focus-visible:ring-2 focus-visible:ring-accent/50 active:cursor-grabbing max-[360px]:size-[150px]"
    >
      <svg viewBox={`0 0 ${SIZE} ${SIZE}`} className="absolute inset-0 size-full" aria-hidden>
        {Array.from({ length: 24 }, (_, i) => {
          const a = (i * 15 * Math.PI) / 180;
          const major = i % 6 === 0;
          const inner = major ? 62 : 64;
          return (
            <line
              key={i}
              x1={CENTER + inner * Math.sin(a)}
              y1={CENTER - inner * Math.cos(a)}
              x2={CENTER + 69 * Math.sin(a)}
              y2={CENTER - 69 * Math.cos(a)}
              stroke="var(--foreground)"
              strokeOpacity={major ? 0.32 : 0.2}
              strokeWidth={1.25}
              strokeLinecap="round"
            />
          );
        })}
        <circle
          cx={CENTER}
          cy={CENTER}
          r={RADIUS}
          fill="none"
          stroke="var(--foreground)"
          strokeOpacity={0.1}
          strokeWidth={2.5}
        />
        <circle
          cx={CENTER}
          cy={CENTER}
          r={RADIUS}
          fill="none"
          stroke="var(--accent)"
          strokeWidth={2.5}
          strokeLinecap="round"
          strokeDasharray={`${(clamp(shown, 0, DIAL_MAX) / DIAL_MAX) * arcLength} ${arcLength}`}
          transform={`rotate(-90 ${CENTER} ${CENTER})`}
        />
      </svg>
      <motion.span
        aria-hidden
        className="absolute size-3 rounded-full bg-surface shadow-[var(--shadow-raised)] ring-2 ring-accent"
        style={{ insetInlineStart: 0, top: 0 }}
        animate={{ x: knobX - 6, y: knobY - 6 }}
        transition={
          display !== null
            ? { duration: 0 }
            : pickTransition(reduced, motionTokens.spring.responsive)
        }
      />
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-0.5">
        <span className="flex items-baseline gap-1 leading-none">
          <span className="text-2xl font-normal tabular-nums text-foreground">
            {Math.round(shown)}
          </span>
          <span className="text-[13px] text-secondary">min</span>
        </span>
        <span className="text-xs leading-[17px] text-secondary">{untilText}</span>
      </div>
    </div>
  );
}
