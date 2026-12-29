import { useEffect, useRef, useState } from "react";
import { RankBadge } from "./parts";
import type { InsightDriver, InsightMetric } from "./types";

const HEIGHT = 112;
const INSET = 10;

function monotonePath(xs: number[], ys: number[]): string {
  const n = xs.length;
  if (n < 2) return "";
  const slopes: number[] = [];
  for (let i = 0; i < n - 1; i++) slopes.push(((ys[i + 1] ?? 0) - (ys[i] ?? 0)) / ((xs[i + 1] ?? 0) - (xs[i] ?? 0)));
  const tangents: number[] = new Array(n).fill(0);
  tangents[0] = slopes[0] ?? 0;
  tangents[n - 1] = slopes[n - 2] ?? 0;
  for (let i = 1; i < n - 1; i++) {
    const sPrev = slopes[i - 1] ?? 0;
    const sNext = slopes[i] ?? 0;
    if (sPrev * sNext <= 0) tangents[i] = 0;
    else {
      const dxNext = (xs[i + 1] ?? 0) - (xs[i] ?? 0);
      const dxPrev = (xs[i] ?? 0) - (xs[i - 1] ?? 0);
      const w1 = 2 * dxNext + dxPrev;
      const w2 = dxNext + 2 * dxPrev;
      tangents[i] = (w1 + w2) / (w1 / sPrev + w2 / sNext);
    }
  }
  let d = `M${(xs[0] ?? 0).toFixed(2)},${(ys[0] ?? 0).toFixed(2)}`;
  for (let i = 0; i < n - 1; i++) {
    const x0 = xs[i] ?? 0;
    const x1 = xs[i + 1] ?? 0;
    const y0 = ys[i] ?? 0;
    const y1 = ys[i + 1] ?? 0;
    const dx = (x1 - x0) / 3;
    d += `C${(x0 + dx).toFixed(2)},${(y0 + (tangents[i] ?? 0) * dx).toFixed(2)} ${(x1 - dx).toFixed(2)},${(y1 - (tangents[i + 1] ?? 0) * dx).toFixed(2)} ${x1.toFixed(2)},${y1.toFixed(2)}`;
  }
  return d;
}

export interface ChartAnnotation {
  driver: InsightDriver;
  state: "active" | "read" | "hidden";
}

export function InsightChart({
  metric,
  annotations,
  onInteract,
}: {
  metric: InsightMetric;
  annotations: ChartAnnotation[];
  onInteract?: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(598);
  const [readout, setReadout] = useState<number | null>(null);
  const scrubbing = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      if (entry) setWidth(entry.contentRect.width);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const all = [...metric.series, ...metric.previousSeries];
  const min = Math.min(...all);
  const max = Math.max(...all);
  const span = max - min || 1;
  const top = HEIGHT * 0.313;
  const bottom = HEIGHT * 0.879;
  const x = (i: number) =>
    INSET + (i / Math.max(metric.series.length - 1, 1)) * (width - INSET * 2);
  const y = (v: number) => top + ((max - v) / span) * (bottom - top);
  const xs = metric.series.map((_, i) => x(i));
  const format = metric.format ?? ((v: number) => `${v}`);
  const pick = (clientX: number) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const rtl = getComputedStyle(el).direction === "rtl";
    const px = rtl ? rect.right - clientX : clientX - rect.left;
    let best = 0;
    xs.forEach((cx, i) => {
      if (Math.abs(cx - px) < Math.abs((xs[best] ?? 0) - px)) best = i;
    });
    setReadout(best);
  };
  const step = (delta: number) => {
    onInteract?.();
    setReadout((cur) => {
      const next = (cur ?? (delta > 0 ? -1 : metric.series.length)) + delta;
      return Math.min(Math.max(next, 0), metric.series.length - 1);
    });
  };
  return (
    <div
      ref={ref}
      role="group"
      tabIndex={0}
      aria-label={`${metric.label}, ${metric.points[0]} to ${metric.points[metric.points.length - 1]}. Use the arrow keys to read each point.`}
      className="relative h-28 w-full touch-pan-y rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-focus"
      onPointerMove={(e) => {
        if (e.pointerType === "mouse" || scrubbing.current) pick(e.clientX);
      }}
      onPointerDown={(e) => {
        scrubbing.current = true;
        onInteract?.();
        pick(e.clientX);
      }}
      onPointerUp={() => (scrubbing.current = false)}
      onPointerLeave={() => {
        scrubbing.current = false;
        setReadout(null);
      }}
      onKeyDown={(e) => {
        const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
        if (e.key === "ArrowRight") step(rtl ? -1 : 1);
        else if (e.key === "ArrowLeft") step(rtl ? 1 : -1);
        else if (e.key === "Home") { onInteract?.(); setReadout(0); }
        else if (e.key === "End") { onInteract?.(); setReadout(metric.series.length - 1); }
        else if (e.key === "Escape") setReadout(null);
        else return;
        e.preventDefault();
      }}
    >
      <svg
        width={width}
        height={HEIGHT}
        viewBox={`0 0 ${width} ${HEIGHT}`}
        className="block rtl:-scale-x-100"
        aria-hidden="true"
      >
        <line x1={0} y1={HEIGHT - 0.5} x2={width} y2={HEIGHT - 0.5} stroke="var(--border-subtle)" />
        <path
          d={monotonePath(xs, metric.previousSeries.map(y))}
          fill="none"
          stroke="var(--text-muted)"
          strokeWidth={1.5}
          strokeDasharray="3 4"
          opacity={0.75}
        />
        <path
          d={monotonePath(xs, metric.series.map(y))}
          fill="none"
          strokeWidth={2}
          strokeLinecap="round"
          className="[stroke:var(--accent)] dark:[stroke:oklch(from_var(--accent)_max(l,0.63)_c_h)]"
        />
        {annotations.map(({ driver, state }) => (
          <line
            key={driver.id}
            x1={x(driver.point)}
            y1={23}
            x2={x(driver.point)}
            y2={y(metric.series[driver.point] ?? 0) - 6}
            strokeDasharray="2 3"
            className={`transition-opacity duration-200 ${
              state === "active"
                ? "[stroke:var(--accent)]"
                : "[stroke:var(--border)]"
            }`}
            opacity={state === "hidden" ? 0 : 1}
          />
        ))}
        {readout !== null && (
          <line
            x1={x(readout)}
            y1={24}
            x2={x(readout)}
            y2={HEIGHT - 17}
            stroke="var(--border)"
          />
        )}
      </svg>

      {annotations.map(({ driver, state }) => (
        <span
          key={driver.id}
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 transition-opacity duration-200 ${
            state === "hidden" ? "opacity-0" : "opacity-100"
          }`}
        >
          <span
            className={`absolute size-[9px] rounded-full border-[1.5px] ${
              state === "active"
                ? "border-accent bg-accent"
                : "border-accent bg-surface"
            }`}
            style={{
              insetInlineStart: x(driver.point) - 4.5,
              top: y(metric.series[driver.point] ?? 0) - 4.5,
            }}
          />
          <span className="absolute top-px" style={{ insetInlineStart: x(driver.point) - 9 }}>
            <RankBadge delta={driver.delta} active={state === "active"} raised />
          </span>
        </span>
      ))}

      {readout !== null && (
        <>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute size-[7px] rounded-full border-[1.5px] border-muted bg-surface"
            style={{
              insetInlineStart: x(readout) - 3.5,
              top: y(metric.previousSeries[readout] ?? 0) - 3.5,
            }}
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute size-[9px] rounded-full bg-accent"
            style={{
              insetInlineStart: x(readout) - 4.5,
              top: y(metric.series[readout] ?? 0) - 4.5,
            }}
          />
          <span
            aria-hidden="true"
            dir="ltr"
            className="pointer-events-none absolute -top-1 z-10 flex h-7 -translate-x-1/2 items-center gap-2.5 rounded-[10px] border border-border bg-surface px-2.5 text-[13px] leading-5 whitespace-nowrap shadow-raised rtl:translate-x-1/2"
            style={{
              insetInlineStart: Math.min(Math.max(x(readout), 118), Math.max(width - 118, 118)),
            }}
          >
            <span className="text-muted">{metric.points[readout]}</span>
            <span className="flex items-center gap-1.5 font-medium tabular-nums">
              <i className="h-0.5 w-3 rounded-[1px] bg-accent" />
              {format(metric.series[readout] ?? 0)}
            </span>
            <span className="flex items-center gap-1.5 font-medium tabular-nums">
              <i className="h-0 w-3 border-t border-dashed border-muted" />{format(metric.previousSeries[readout] ?? 0)}
            </span>
          </span>
        </>
      )}
      <span aria-live="polite" className="sr-only">
        {readout !== null
          ? `${metric.points[readout]}: ${format(metric.series[readout] ?? 0)}, ${metric.legend?.previous ?? "Previous"} ${format(metric.previousSeries[readout] ?? 0)}`
          : ""}
      </span>
    </div>
  );
}
