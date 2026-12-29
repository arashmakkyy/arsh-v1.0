"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import type { LossSample, TrainingStatus } from "./types";

const PLOT_H = 156;
const PAD_START = 32;
const PAD_END = 6;
const PAD_TOP = 14;
const PAD_BOTTOM = 10;

export const ACCENT = "light-dark(var(--accent), oklch(from var(--accent) max(l, min(calc(l + 0.08), 0.63)) c h))";
export const VAL_COLOR = "light-dark(var(--tone-orchid), oklch(from var(--tone-orchid) 0.58 0.19 h))";

function smooth(samples: LossSample[], key: "train" | "val") {
  const pts = samples.filter((s) => s[key] != null);
  let ema: number | null = null;
  return pts.map((s) => {
    const v = s[key]!;
    ema = ema === null ? v : ema + (v - ema) * (key === "train" ? 0.38 : 1);
    return { step: s.step, value: key === "train" ? ema : v };
  });
}

interface ChartProps {
  loss: LossSample[];
  step: number;
  totalSteps: number;
  epochs: number;
  status: TrainingStatus;
  activity?: string;
  inspect: number | null;
  onInspect: (index: number | null) => void;
  ariaLabel: string;
  epochLabel: string;
}

export function LossChart({ loss, step, totalSteps, epochs, status, activity, inspect, onInspect, ariaLabel, epochLabel }: ChartProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(598);
  const reduced = useReducedMotion();
  const [shownStep, setShownStep] = useState(step);
  const shownRef = useRef(step);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setWidth(el.clientWidth));
    ro.observe(el);
    setWidth(el.clientWidth);
    return () => ro.disconnect();
  }, []);

  // Ease the drawn curve toward the latest step (120ms exponential).
  useEffect(() => {
    if (reduced || step < shownRef.current) {
      shownRef.current = step;
      setShownStep(step);
      return;
    }
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = now - last;
      last = now;
      const next = shownRef.current + (step - shownRef.current) * (1 - Math.exp(-dt / 120));
      shownRef.current = Math.abs(step - next) < 0.5 ? step : next;
      setShownStep(shownRef.current);
      if (shownRef.current !== step) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [step, reduced]);

  const rtl = typeof document !== "undefined"
    && wrapRef.current?.closest("[dir]")?.getAttribute("dir") === "rtl";
  const plotW = Math.max(40, width - PAD_START - PAD_END);
  const x = (s: number) => {
    const px = PAD_START + (s / Math.max(1, totalSteps)) * plotW;
    return rtl ? width - px : px;
  };
  const yMax = useMemo(() => {
    const first = loss.slice(0, 12).flatMap((s) => [s.train ?? 0, s.val ?? 0]);
    return first.length === 0 ? 2 : Math.max(1, Math.ceil(Math.max(0, ...first) * 2) / 2);
  }, [loss]);
  const y = (v: number) => PAD_TOP + (1 - v / yMax) * (PLOT_H - PAD_TOP - PAD_BOTTOM);

  const visible = loss.filter((s) => s.step <= shownStep + 10);
  const path = (pts: { step: number; value: number }[]) =>
    pts.filter((p) => p.step <= shownStep + 10)
      .map((p, i) => `${i === 0 ? "M" : "L"}${x(Math.min(p.step, shownStep)).toFixed(1)},${y(p.value).toFixed(1)}`)
      .join(" ");
  const trainSmooth = smooth(visible, "train");
  const trainRaw = visible.filter((s) => s.train != null)
    .map((s) => ({ step: s.step, value: s.train! }));
  const valPts = smooth(visible, "val");
  const lastTrain = trainSmooth[trainSmooth.length - 1];
  const inspected = inspect != null ? loss[inspect] : undefined;
  const markerStep = inspected?.step ?? Math.min(step, shownStep);
  const markerValue = inspected?.train ?? lastTrain?.value;
  const failed = status === "failed";

  const pickFromClientX = (clientX: number) => {
    const rect = wrapRef.current?.getBoundingClientRect();
    if (!rect || loss.length === 0) return;
    let px = clientX - rect.left;
    if (rtl) px = width - px;
    const target = ((px - PAD_START) / plotW) * totalSteps;
    let best = 0;
    loss.forEach((s, i) => {
      if (Math.abs(s.step - target) < Math.abs(loss[best]!.step - target)) best = i;
    });
    onInspect(best);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (loss.length === 0) return;
    const cur = inspect ?? loss.length - 1;
    const jump = e.shiftKey ? 10 : 1;
    const dir = rtl ? -1 : 1;
    if (e.key === "ArrowRight") { e.preventDefault(); onInspect(Math.min(loss.length - 1, cur + jump * dir)); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); onInspect(Math.max(0, cur - jump * dir)); }
    else if (e.key === "Home") { e.preventDefault(); onInspect(0); }
    else if (e.key === "End") { e.preventDefault(); onInspect(loss.length - 1); }
    else if (e.key === "Escape") onInspect(null);
  };

  const ticks = [0, yMax / 2, yMax];
  return (
    <div>
      <div
        ref={wrapRef}
        role="group"
        tabIndex={0}
        aria-label={ariaLabel}
        onKeyDown={onKeyDown}
        onPointerMove={(e) => { if (e.pointerType !== "touch") pickFromClientX(e.clientX); }}
        onPointerDown={(e) => pickFromClientX(e.clientX)}
        onPointerLeave={() => onInspect(null)}
        className="relative touch-pan-y rounded-[10px] outline-none focus-visible:ring-2 focus-visible:ring-focus"
        style={{ height: PLOT_H }}
      >
        <svg width={width} height={PLOT_H} aria-hidden className="block">
          {ticks.map((t) => (
            <g key={t}>
              <line x1={rtl ? PAD_END : PAD_START} x2={rtl ? width - PAD_START : width - PAD_END}
                y1={y(t)} y2={y(t)} stroke="var(--border-subtle)" strokeWidth={1} />
              <text x={rtl ? width - PAD_START + 8 : PAD_START - 8} y={y(t) + 4}
                textAnchor={rtl ? "start" : "end"} fontSize={11} fill="var(--text-muted)"
                style={{ fontVariantNumeric: "tabular-nums" }}>
                {t.toFixed(1)}
              </text>
            </g>
          ))}
          {Array.from({ length: epochs - 1 }, (_, i) => {
            const bx = x(((i + 1) / epochs) * totalSteps);
            return <line key={i} x1={bx} x2={bx} y1={PAD_TOP - 6} y2={y(0)}
              stroke="var(--border)" strokeWidth={1} strokeDasharray="2 3" />;
          })}
          {loss.length > 0 && markerValue != null && (inspect != null || step < totalSteps) && (
            <line x1={x(markerStep)} x2={x(markerStep)} y1={PAD_TOP - 6} y2={y(0)}
              stroke={ACCENT} strokeWidth={1} opacity={0.35} />
          )}
          <path d={path(trainRaw)} fill="none" stroke={ACCENT} strokeWidth={1.25} opacity={0.3} />
          <path d={path(valPts)} fill="none" stroke={VAL_COLOR} strokeWidth={2} strokeLinejoin="round" />
          <path d={path(trainSmooth)} fill="none" stroke={ACCENT} strokeWidth={2} strokeLinejoin="round" />
          {loss.length > 0 && markerValue != null && (
            <circle cx={x(markerStep)} cy={y(markerValue)} r={3.5}
              fill={failed && inspect == null ? "var(--tone-rose)" : ACCENT}
              stroke="var(--surface)" strokeWidth={1.5} />
          )}
        </svg>
        {activity && loss.length === 0 && (
          <p className="absolute inset-0 flex items-center justify-center text-[13px] text-muted">
            <bdi dir="auto">{activity}</bdi>
          </p>
        )}
      </div>
      <div className="mt-2 flex gap-1" style={{ paddingInlineStart: PAD_START, paddingInlineEnd: PAD_END }}
        aria-hidden>
        {Array.from({ length: epochs }, (_, i) => {
          const start = (i / epochs) * totalSteps;
          const end = ((i + 1) / epochs) * totalSteps;
          const fill = Math.min(1, Math.max(0, (shownStep - start) / (end - start)));
          const done = status === "failed" || status === "cancelled";
          return (
            <div key={i} className="min-w-0 flex-1">
              <div className="h-1 overflow-hidden rounded-full bg-surface-muted">
                <div className="h-full rounded-full"
                  style={{ width: `${fill * 100}%`, background: done ? "var(--text-muted)" : ACCENT }} />
              </div>
              <p className="mt-1.5 text-xs leading-4 text-muted">
                <bdi dir="ltr">{epochLabel} {i + 1}</bdi>
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
