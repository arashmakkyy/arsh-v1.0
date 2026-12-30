import { motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import {
  areaPath,
  dateAt,
  formatDate,
  formatValue,
  linePath,
  resample,
  type Windows,
} from "./geometry";
import { motionTokens, pickTransition } from "./motion";
import type { Kpi } from "./types";

const TOP = 28;
const BOTTOM = 178;
const LABEL_W = 56;

export function DetailChart({
  kpi,
  win,
  days,
  end,
  compare,
  rtl,
}: {
  kpi: Kpi;
  win: Windows;
  days: number;
  end: string;
  compare: boolean;
  rtl: boolean;
}) {
  const reduced = useReducedMotion();
  const wrapRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(598);
  const [cursor, setCursor] = useState<number | null>(null);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setWidth(el.clientWidth));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const plotW = Math.max(120, width - LABEL_W);
  const curr = resample(win.current, 72);
  const prev = resample(win.previous, 72);
  const all = compare ? [...curr, ...prev] : curr;
  const min = Math.min(...all);
  const max = Math.max(...all);
  const span = max - min || 1;
  const toPoints = (vals: number[]) =>
    vals.map((v, i) => ({
      x: (i / (vals.length - 1)) * plotW,
      y: TOP + (1 - (v - min) / span) * (BOTTOM - TOP),
    }));
  const currPts = toPoints(curr);
  const prevPts = toPoints(prev);
  const transition = pickTransition(reduced, {
    duration: motionTokens.duration.considered,
    ease: motionTokens.ease.inOut,
  });

  const dayIndex = (clientX: number) => {
    const rect = wrapRef.current!.getBoundingClientRect();
    const x = rtl ? rect.right - clientX : clientX - rect.left;
    const t = Math.min(1, Math.max(0, x / plotW));
    return Math.round(t * (days - 1));
  };
  const cursorX = cursor === null ? 0 : (cursor / (days - 1)) * plotW;
  const yFor = (v: number) => TOP + (1 - (v - min) / span) * (BOTTOM - TOP);
  const midIdx = Math.floor((days - 1) / 2);
  const midDate = dateAt(end, days - 1 - midIdx);

  return (
    <div
      ref={wrapRef}
      dir="ltr"
      role="img"
      tabIndex={0}
      aria-label={`${kpi.label} over the last ${days} days, from ${formatValue(kpi, win.current[0] ?? 0)} to ${formatValue(kpi, win.value)}.`}
      className="relative h-[220px] w-full touch-none rounded-[10px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--kd-accent)"
      onPointerMove={(e) => setCursor(dayIndex(e.clientX))}
      onPointerLeave={() => setCursor(null)}
      onKeyDown={(e) => {
        if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
        e.preventDefault();
        const dir = (e.key === "ArrowRight" ? 1 : -1) * (rtl ? -1 : 1);
        setCursor((c) => Math.min(days - 1, Math.max(0, (c ?? days - 1) + dir)));
      }}
      onBlur={() => setCursor(null)}
    >
      <svg width={width} height={220} aria-hidden="true" className="block">
        {[TOP, (TOP + BOTTOM) / 2, BOTTOM].map((y, i) => (
          <g key={y}>
            <line x1={0} x2={plotW} y1={y} y2={y} className="stroke-border-subtle" strokeWidth={1} />
            <text
              x={plotW + 10}
              y={y + 4}
              className="fill-(--kd-muted) text-[12px]"
            >
              {formatValue(kpi, [max, (max + min) / 2, min][i]!)}
            </text>
          </g>
        ))}
        <motion.path
          initial={false}
          animate={{ d: areaPath(currPts, 196) }}
          transition={transition}
          className="fill-[color-mix(in_oklab,var(--kd-accent)_10%,transparent)]"
        />
        <motion.path
          initial={false}
          animate={{ d: linePath(prevPts), opacity: compare ? 1 : 0 }}
          transition={transition}
          fill="none"
          strokeWidth={1.5}
          strokeDasharray="4 4"
          strokeLinecap="round"
          className="stroke-(--kd-muted)"
        />
        <motion.path
          initial={false}
          animate={{ d: linePath(currPts) }}
          transition={transition}
          fill="none"
          strokeWidth={1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="stroke-(--kd-accent)"
        />
        {cursor !== null && (
          <g>
            <line
              x1={cursorX}
              x2={cursorX}
              y1={TOP}
              y2={BOTTOM}
              className="stroke-border-strong"
              strokeWidth={1}
            />
            {compare && (
              <circle
                cx={cursorX}
                cy={yFor(win.previous[cursor] ?? 0)}
                r={3.5}
                strokeWidth={1.5}
                className="fill-surface stroke-(--kd-muted)"
              />
            )}
            <circle
              cx={cursorX}
              cy={yFor(win.current[cursor] ?? 0)}
              r={3.5}
              strokeWidth={1.5}
              className="fill-surface stroke-(--kd-accent)"
            />
          </g>
        )}
        <text x={0} y={214} textAnchor="start" className="fill-(--kd-muted) text-[12px]">
          {formatDate(dateAt(end, days - 1))}
        </text>
        <text
          x={(midIdx / (days - 1)) * plotW}
          y={214}
          textAnchor="middle"
          className="fill-(--kd-muted) text-[12px]"
        >
          {formatDate(midDate)}
        </text>
        <text x={plotW} y={214} textAnchor="end" className="fill-(--kd-muted) text-[12px]">
          {formatDate(dateAt(end, 0))}
        </text>
      </svg>
      {cursor !== null && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-2 z-10 min-w-[132px] rounded-[12px] border border-border bg-surface px-3 py-2 shadow-[0_8px_24px_-8px_oklch(0%_0_0/0.18)]"
          style={
            rtl
              ? { right: Math.min(Math.max(cursorX - 66, 0), Math.max(width - 150, 0)) }
              : { left: Math.min(Math.max(cursorX - 66, 0), Math.max(width - 150, 0)) }
          }
        >
          <div className="text-[12px] leading-[17.4px] text-(--kd-muted)" dir="ltr">
            {formatDate(dateAt(end, days - 1 - cursor))}
          </div>
          <div className="text-[13px] leading-[18.85px] font-semibold" dir="ltr">
            {formatValue(kpi, win.current[cursor] ?? 0)}
          </div>
          {compare && (
            <div className="text-[12px] leading-[17.4px] text-(--kd-muted)" dir="ltr">
              {formatValue(kpi, win.previous[cursor] ?? 0)} a period earlier
            </div>
          )}
        </div>
      )}
    </div>
  );
}
