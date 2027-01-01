import { useEffect, useMemo, useRef, useState } from "react";
import { twMerge } from "tailwind-merge";
import { Delta } from "./parts";
import { METRICS, fmtDay, fmtInt } from "./series";
import type { MetricId } from "./types";

export interface Kpi {
  id: MetricId; value: number; change: number; // percent, or points for bounce
}

function smoothPath(pts: [number, number][]): string {
  if (pts.length < 2) return "";
  // Monotone cubic (Fritsch–Carlson): flat tangents at extrema, no overshoot.
  const n = pts.length;
  const dx: number[] = [], slope: number[] = [];
  for (let i = 0; i < n - 1; i++) {
    dx.push(pts[i + 1]![0] - pts[i]![0]);
    slope.push((pts[i + 1]![1] - pts[i]![1]) / Math.max(1, dx[i]!));
  }
  const m: number[] = [slope[0]!];
  for (let i = 1; i < n - 1; i++) {
    m.push(slope[i - 1]! * slope[i]! <= 0 ? 0 : (slope[i - 1]! + slope[i]!) / 2);
  }
  m.push(slope[n - 2]!);
  for (let i = 0; i < n - 1; i++) {
    if (slope[i] === 0) { m[i] = 0; m[i + 1] = 0; continue; }
    const a = m[i]! / slope[i]!, b = m[i + 1]! / slope[i]!;
    const s = a * a + b * b;
    if (s > 9) {
      const t = 3 / Math.sqrt(s);
      m[i] = t * a * slope[i]!;
      m[i + 1] = t * b * slope[i]!;
    }
  }
  let d = `M${pts[0]![0].toFixed(1)},${pts[0]![1].toFixed(1)}`;
  for (let i = 0; i < n - 1; i++) {
    const p1 = pts[i]!, p2 = pts[i + 1]!, h = dx[i]!;
    const c1x = p1[0] + h / 3, c1y = p1[1] + (m[i]! * h) / 3;
    const c2x = p2[0] - h / 3, c2y = p2[1] - (m[i + 1]! * h) / 3;
    d += `C${c1x.toFixed(1)},${c1y.toFixed(1)} ${c2x.toFixed(1)},${c2y.toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
  }
  return d;
}

const niceStep = (max: number) => {
  const steps = [100, 250, 500, 1000, 2000, 2500, 5000, 10000, 20000, 50000];
  return steps.find((s) => max / s <= 3.4) ?? 50000;
};
const axisFmt = (v: number) => (v >= 1000 ? `${v / 1000}K` : `${v}`);

export function KpiStrip({ kpis, metric, onMetric }: {
  kpis: Kpi[]; metric: MetricId; onMetric: (m: MetricId) => void;
}) {
  return (
    <div role="tablist" aria-label="Metrics"
      className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden max-[600px]:[mask-image:linear-gradient(to_right,black_88%,transparent_99%)] max-[600px]:rtl:[mask-image:linear-gradient(to_left,black_88%,transparent_99%)]">
      {METRICS.map((m, i) => {
        const kpi = kpis[i]!;
        const active = metric === m.id;
        return (
          <button
            key={m.id}
            role="tab"
            aria-selected={active}
            tabIndex={active ? 0 : -1}
            onClick={() => onMetric(m.id)}
            onKeyDown={(e) => {
              if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
              const dir = (e.key === "ArrowRight" ? 1 : -1) * (document.dir === "rtl" ? -1 : 1);
              const next = METRICS[(i + dir + METRICS.length) % METRICS.length]!;
              onMetric(next.id);
              (e.currentTarget.parentElement?.children[(i + dir + METRICS.length) % METRICS.length] as HTMLElement)?.focus();
            }}
            className={twMerge(
              "min-w-[127px] flex-1 min-[860px]:min-w-[168px] rounded-[14px] border px-3.5 pt-2.5 pb-3 text-start transition-colors",
              active
                ? "border-accent/50 bg-accent/[0.07]"
                : "border-border bg-surface hover:bg-surface-muted",
            )}
          >
            <span className={twMerge("block text-[13px] leading-[18.85px]", active ? "text-accent" : "text-secondary")}>
              {m.label}
            </span>
            <span className="block text-[20px] leading-[30px] font-medium tracking-[-0.01em] tabular-nums">
              {m.format(kpi.value)}
            </span>
            <Delta value={kpi.change} invert={m.invert} suffix={m.id === "bounce" ? " pts" : "%"} />
          </button>
        );
      })}
    </div>
  );
}

export function MainChart({ values, prev, from, compare, metric, onZoom }: {
  values: number[]; prev: number[]; from: number; compare: boolean;
  metric: MetricId; onZoom: (a: number, b: number) => void;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(900);
  const [inspect, setInspect] = useState<number | null>(null);
  const [drag, setDrag] = useState<[number, number] | null>(null);
  const [sel, setSel] = useState<[number, number] | null>(null);
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setW(el.clientWidth));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const H = w < 640 ? 233 : 322;
  const padL = 44, padR = 6, padT = w < 640 ? 26 : 18, padB = w < 640 ? 39 : 37;
  const iw = Math.max(50, w - padL - padR), ih = H - padT - padB;
  const max = Math.max(...values, ...(compare ? prev : [0])) * 1.08;
  const step = niceStep(max);
  const top = Math.ceil(max / step) * step;
  const ticks = useMemo(() => {
    const t: number[] = [];
    for (let v = 0; v <= top; v += step) t.push(v);
    return t;
  }, [top, step]);
  const x = (i: number) => padL + (values.length < 2 ? iw / 2 : (i / (values.length - 1)) * iw);
  const y = (v: number) => padT + ih - (v / top) * ih;
  const pts: [number, number][] = values.map((v, i) => [x(i), y(v)]);
  const prevPts: [number, number][] = prev.map((v, i) => [x(i), y(v)]);
  const line = smoothPath(pts);
  const area = `${line}L${x(values.length - 1).toFixed(1)},${(padT + ih).toFixed(1)}L${padL},${(padT + ih).toFixed(1)}Z`;
  const xTickCount = w < 640 ? 3 : 7;
  const tickStep = Math.ceil((values.length - 1) / (xTickCount - 1));
  const xTicks = [...new Set([
    ...Array.from({ length: xTickCount - 1 }, (_, k) => k * tickStep),
    values.length - 1,
  ])].filter((i) => i < values.length);

  const idxAt = (clientX: number) => {
    const r = wrapRef.current?.getBoundingClientRect();
    if (!r) return 0;
    const ratio = (clientX - r.left - padL) / iw;
    return Math.max(0, Math.min(values.length - 1, Math.round(ratio * (values.length - 1))));
  };
  const fmtVal = METRICS.find((m) => m.id === metric)?.format ?? fmtInt;

  return (
    <div ref={wrapRef} className="relative w-full" dir="ltr">
      <svg
        width={w} height={H} role="img" tabIndex={0}
        aria-label="Daily chart. Arrow keys inspect a day, Shift with arrows selects a span, Enter zooms, Escape clears."
        className="block touch-none select-none focus-visible:outline-2 focus-visible:outline-accent"
        onPointerMove={(e) => { setInspect(idxAt(e.clientX)); if (drag) setDrag([drag[0], idxAt(e.clientX)]); }}
        onPointerLeave={() => { setInspect(null); setDrag(null); }}
        onPointerDown={(e) => setDrag([idxAt(e.clientX), idxAt(e.clientX)])}
        onPointerUp={() => {
          if (drag && Math.abs(drag[1] - drag[0]) >= 2) onZoom(Math.min(...drag), Math.max(...drag));
          setDrag(null);
        }}
        onKeyDown={(e) => {
          const cur = inspect ?? values.length - 1;
          if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
            e.preventDefault();
            const next = Math.max(0, Math.min(values.length - 1, cur + (e.key === "ArrowRight" ? 1 : -1)));
            if (e.shiftKey) setSel([sel ? sel[0] : cur, next]);
            setInspect(next);
          } else if (e.key === "Enter" && sel && sel[0] !== sel[1]) {
            onZoom(Math.min(...sel), Math.max(...sel)); setSel(null);
          } else if (e.key === "Escape") { setSel(null); setInspect(null); }
        }}
      >
        {ticks.map((t) => (
          <g key={t}>
            <line x1={padL} x2={w - padR} y1={y(t)} y2={y(t)} stroke="var(--border-subtle)" strokeWidth={1} />
            <text x={padL - 10} y={y(t) + 4} textAnchor="end" fontSize={12} fill="var(--text-muted)">{axisFmt(t)}</text>
          </g>
        ))}
        {(drag || sel) && (() => {
          const [a, b] = drag ?? sel!;
          return <rect x={x(Math.min(a, b))} y={padT} width={Math.abs(x(b) - x(a))} height={ih}
            fill="var(--accent)" opacity={0.12} />;
        })()}
        <path d={area} fill="var(--accent)" opacity={0.1} />
        {compare && <path d={smoothPath(prevPts)} fill="none" stroke="var(--text-muted)" strokeWidth={1.5} strokeDasharray="4 4" />}
        <path d={line} fill="none" stroke="var(--accent)" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
        {inspect !== null && (
          <g>
            <line x1={x(inspect)} x2={x(inspect)} y1={padT} y2={padT + ih} stroke="var(--border-strong)" strokeWidth={1} />
            <circle cx={x(inspect)} cy={y(values[inspect] ?? 0)} r={4} fill="var(--accent)" stroke="var(--surface)" strokeWidth={2} />
          </g>
        )}
        {xTicks.map((i) => (
          <text key={i} x={x(i)} y={H - 6} textAnchor={i === 0 ? "start" : i === values.length - 1 ? "end" : "middle"}
            fontSize={12} fill="var(--text-muted)">{fmtDay(from + i)}</text>
        ))}
      </svg>
      {inspect !== null && (
        <div
          className="pointer-events-none absolute z-10 -translate-x-1/2 rounded-[10px] border border-border bg-surface px-2.5 py-1.5 text-[12px] whitespace-nowrap shadow-[var(--shadow-raised)]"
          style={{ left: Math.max(64, Math.min(w - 64, x(inspect))), top: 0 }}
          role="status"
        >
          <span className="text-muted">{fmtDay(from + inspect)}</span>{" "}
          <span className="font-medium tabular-nums">{fmtVal(values[inspect] ?? 0)}</span>
          {compare && prev[inspect] !== undefined && (
            <span className="text-muted"> · {fmtVal(prev[inspect] ?? 0)}</span>
          )}
        </div>
      )}
    </div>
  );
}
