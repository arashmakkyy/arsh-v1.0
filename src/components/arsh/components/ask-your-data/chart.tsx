import { useEffect, useMemo, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { motionTokens } from "../../lib/motion-tokens";
import { SERIES_COLORS, type AskYourDataChart, type AskYourDataLabels, type AskYourDataResult } from "./types";

const H = 220, TOP = 8, BOTTOM = 24, START = 44, END = 6;
const fmtDefault = (v: number) => new Intl.NumberFormat("en-US").format(Math.round(v));
export function seriesColor(result: AskYourDataResult, i: number): string {
  return result.series[i]?.color ?? SERIES_COLORS[i % SERIES_COLORS.length]!;
}
function niceTicks(max: number): number[] {
  if (max <= 0) return [0, 1];
  const raw = max / 4;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw) ?? 10 * mag;
  const top = Math.ceil(max / step) * step;
  const ticks: number[] = [];
  for (let v = 0; v <= top + step / 2; v += step) ticks.push(Math.round(v * 1000) / 1000);
  return ticks;
}

export function Legend({ result }: { result: AskYourDataResult }) {
  const fmt = result.formatValue ?? fmtDefault;
  const mode = result.legendValue ?? (result.stacked === false ? "none" : "sum");
  return (
    <div className="flex flex-wrap items-center gap-x-[30px] gap-y-1.5">
      {result.series.map((s, i) => (
        <span key={s.id} className="inline-flex items-center gap-1.5 text-xs leading-4">
          <span aria-hidden="true" className="size-2 rounded-[2.5px]" style={{ background: seriesColor(result, i) }} />
          <span className="text-secondary">{s.label}</span>
          {mode !== "none" && (
            <span className="tabular-nums text-foreground">
              {fmt(mode === "sum" ? s.values.reduce((a, b) => a + b, 0) : (s.values[s.values.length - 1] ?? 0))}
            </span>
          )}
        </span>
      ))}
    </div>
  );
}

export function ChartView({ result, chart, labels }: { result: AskYourDataResult; chart: AskYourDataChart; labels: AskYourDataLabels }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(686);
  const [active, setActive] = useState<number | null>(null);
  const reduced = useReducedMotion();
  const fmt = result.formatValue ?? fmtDefault;
  const stacked = result.stacked !== false;
  const n = result.categories.length;

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setWidth(el.clientWidth));
    ro.observe(el);
    setWidth(el.clientWidth);
    return () => ro.disconnect();
  }, []);
  useEffect(() => setActive(null), [result, chart]);

  const max = useMemo(() => {
    let m = 0;
    for (let c = 0; c < n; c++) {
      const v = stacked && chart === "bar"
        ? result.series.reduce((a, s) => a + (s.values[c] ?? 0), 0)
        : Math.max(...result.series.map((s) => s.values[c] ?? 0));
      m = Math.max(m, v);
    }
    return m;
  }, [result, n, stacked, chart]);
  const ticks = niceTicks(max);
  const top = ticks[ticks.length - 1] ?? 1;
  const plotW = Math.max(80, width - START - END);
  const plotH = H - TOP - BOTTOM;
  const band = plotW / Math.max(1, n);
  const cx = (c: number) => START + band * (c + 0.5);
  const y = (v: number) => TOP + plotH * (1 - v / top);
  const labelEvery = Math.max(1, Math.ceil((width < 520 ? 64 : 46) / band));
  const readout = active !== null
    ? `${result.categories[active]}: ${result.series.map((s) => `${s.label} ${fmt(s.values[active] ?? 0)}`).join(", ")}${stacked ? `, ${labels.total.toLowerCase()} ${fmt(result.series.reduce((a, s) => a + (s.values[active] ?? 0), 0))}` : ""}`
    : "";

  if (chart === "table") return <DataTable result={result} labels={labels} />;

  const pick = (clientX: number) => {
    const rect = wrapRef.current?.getBoundingClientRect();
    if (!rect) return;
    const rtl = getComputedStyle(wrapRef.current!).direction === "rtl";
    let x = clientX - rect.left;
    if (rtl) x = rect.width - x;
    const c = Math.floor((x - START) / band);
    setActive(Math.min(n - 1, Math.max(0, c)));
  };

  return (
    <div ref={wrapRef} className="relative h-[220px] w-full">
      <div
        role="group"
        tabIndex={0}
        aria-label={result.title}
        className="h-full w-full touch-pan-y outline-none focus-visible:outline-2 focus-visible:outline-accent"
        onPointerMove={(e) => pick(e.clientX)}
        onPointerDown={(e) => pick(e.clientX)}
        onPointerLeave={() => setActive(null)}
        onKeyDown={(e) => {
          const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
          const fwd = rtl ? "ArrowLeft" : "ArrowRight";
          const back = rtl ? "ArrowRight" : "ArrowLeft";
          if (e.key === fwd) { e.preventDefault(); setActive((a) => Math.min(n - 1, (a ?? -1) + 1)); }
          else if (e.key === back) { e.preventDefault(); setActive((a) => Math.max(0, (a ?? n) - 1)); }
          else if (e.key === "Home") { e.preventDefault(); setActive(0); }
          else if (e.key === "End") { e.preventDefault(); setActive(n - 1); }
          else if (e.key === "Escape") setActive(null);
        }}
      >
        <svg width={width} height={H} className="block" aria-hidden="true">
          {ticks.map((t) => (
            <g key={t}>
              <line x1={START} x2={width - END} y1={y(t)} y2={y(t)} className="stroke-border-subtle" strokeWidth={1} />
              <text x={START - 8} y={y(t) + 4} textAnchor="end" className="fill-muted text-xs tabular-nums">{fmt(t)}</text>
            </g>
          ))}
          {active !== null && (
            <rect x={START + band * active} y={TOP} width={band} height={plotH} className="fill-surface-muted" opacity={0.55} />
          )}
          {chart === "bar" ? (
            result.categories.map((_, c) => {
              const dim = active !== null && active !== c;
              if (!stacked) {
                const bw = Math.min(14, (band * 0.62) / result.series.length);
                return result.series.map((s, i) => (
                  <motion.rect key={`${c}-${s.id}`} x={cx(c) - (bw * result.series.length) / 2 + i * bw + 0.5}
                    width={Math.max(2, bw - 1)} rx={2} fill={seriesColor(result, i)} opacity={dim ? 0.45 : 1}
                    initial={reduced ? false : { y: y(0), height: 0 }}
                    animate={{ y: y(s.values[c] ?? 0), height: Math.max(0, y(0) - y(s.values[c] ?? 0)) }}
                    transition={{ duration: reduced ? 0 : 0.32, delay: reduced ? 0 : Math.min(0.18, c * 0.015), ease: motionTokens.ease.enter }} />
                ));
              }
              let acc = 0;
              const bw = Math.min(28, band * 0.54);
              return result.series.map((s, i) => {
                const v = s.values[c] ?? 0;
                const yTop = y(acc + v);
                const h = Math.max(0, y(acc) - yTop - (i < result.series.length - 1 ? 1.5 : 0));
                acc += v;
                const isTop = i === result.series.length - 1;
                return isTop ? (
                  <motion.path key={`${c}-${s.id}`} fill={seriesColor(result, i)} opacity={dim ? 0.45 : 1}
                    initial={reduced ? false : { opacity: 0 }} animate={{ opacity: dim ? 0.45 : 1 }}
                    transition={{ duration: reduced ? 0 : 0.32, delay: reduced ? 0 : Math.min(0.18, c * 0.015) }}
                    d={`M ${cx(c) - bw / 2} ${yTop + h} L ${cx(c) - bw / 2} ${yTop + 3} Q ${cx(c) - bw / 2} ${yTop} ${cx(c) - bw / 2 + 3} ${yTop} L ${cx(c) + bw / 2 - 3} ${yTop} Q ${cx(c) + bw / 2} ${yTop} ${cx(c) + bw / 2} ${yTop + 3} L ${cx(c) + bw / 2} ${yTop + h} Z`} />
                ) : (
                  <motion.rect key={`${c}-${s.id}`} x={cx(c) - bw / 2} width={bw} fill={seriesColor(result, i)}
                    opacity={dim ? 0.45 : 1}
                    initial={reduced ? false : { y: y(0), height: 0 }}
                    animate={{ y: yTop, height: h }}
                    transition={{ duration: reduced ? 0 : 0.32, delay: reduced ? 0 : Math.min(0.18, c * 0.015), ease: motionTokens.ease.enter }} />
                );
              });
            })
          ) : (
            result.series.map((s, i) => (
              <motion.path key={s.id} fill="none" stroke={seriesColor(result, i)} strokeWidth={2}
                strokeLinejoin="round" strokeLinecap="round"
                d={s.values.map((v, c) => `${c === 0 ? "M" : "L"} ${cx(c)} ${y(v)}`).join(" ")}
                initial={reduced ? false : { pathLength: 0 }} animate={{ pathLength: 1 }}
                transition={{ duration: reduced ? 0 : 0.46, ease: motionTokens.ease.enter }} />
            ))
          )}
          {active !== null && chart === "line" && result.series.map((s, i) => (
            <circle key={s.id} cx={cx(active)} cy={y(s.values[active] ?? 0)} r={3.5}
              fill={seriesColor(result, i)} className="stroke-surface" strokeWidth={1.5} />
          ))}
          {result.categories.map((cat, c) => c % labelEvery === 0 ? (
            <text key={cat + c} x={cx(c)} y={H - 6} textAnchor="middle" className="fill-muted text-xs">{cat}</text>
          ) : null)}
        </svg>
      </div>
      {active !== null && (
        <div
          className="pointer-events-none absolute top-1 z-10 min-w-[168px] rounded-[14px] border border-border-subtle bg-surface-raised p-3 shadow-floating"
          style={cx(active) > width / 2
            ? { right: Math.max(0, width - cx(active) + 14) }
            : { left: cx(active) + 14 }}
        >
          <p className="text-[13px] font-medium leading-5 text-foreground">{result.categories[active]}</p>
          <div className="mt-1.5 space-y-1">
            {result.series.map((s, i) => (
              <p key={s.id} className="flex items-center gap-2 text-xs leading-4">
                <span aria-hidden="true" className="size-2 rounded-[2.5px]" style={{ background: seriesColor(result, i) }} />
                <span className="text-secondary">{s.label}</span>
                <span className="ms-auto ps-6 tabular-nums text-foreground">{fmt(s.values[active] ?? 0)}</span>
              </p>
            ))}
            {stacked && (
              <p className="flex items-center gap-2 border-t border-border-subtle pt-1.5 text-xs leading-4">
                <span className="ms-4 text-secondary">{labels.total}</span>
                <span className="ms-auto ps-6 tabular-nums text-foreground">
                  {fmt(result.series.reduce((a, s) => a + (s.values[active] ?? 0), 0))}
                </span>
              </p>
            )}
          </div>
        </div>
      )}
      <span aria-live="polite" className="sr-only">{readout}</span>
    </div>
  );
}

function DataTable({ result, labels }: { result: AskYourDataResult; labels: AskYourDataLabels }) {
  const fmt = result.formatValue ?? fmtDefault;
  const stacked = result.stacked !== false;
  return (
    <div className="h-[234px] overflow-auto rounded-[14px] border border-border-subtle">
      <table className="w-full border-collapse text-[13px] leading-5">
        <thead className="sticky top-0 bg-surface">
          <tr className="border-b border-border-subtle">
            <th scope="col" className="px-3.5 py-[6px] text-start font-normal text-muted">{result.categoryLabel ?? labels.category}</th>
            {result.series.map((s, i) => (
              <th key={s.id} scope="col" className="px-3.5 py-[6px] text-end font-normal text-muted">
                <span className="inline-flex items-center gap-1.5">
                  <span aria-hidden="true" className="size-2 rounded-[2.5px]" style={{ background: seriesColor(result, i) }} />
                  {s.label}
                </span>
              </th>
            ))}
            {stacked && <th scope="col" className="px-3.5 py-[6px] text-end font-normal text-muted">{labels.total}</th>}
          </tr>
        </thead>
        <tbody>
          {result.categories.map((cat, c) => (
            <tr key={cat + c} className="border-b border-border-subtle last:border-b-0">
              <th scope="row" className="px-3.5 py-[7px] text-start font-normal text-secondary">{cat}</th>
              {result.series.map((s) => (
                <td key={s.id} className="px-3.5 py-[7px] text-end tabular-nums text-foreground">{fmt(s.values[c] ?? 0)}</td>
              ))}
              {stacked && (
                <td className="px-3.5 py-[7px] text-end tabular-nums text-foreground">
                  {fmt(result.series.reduce((a, s) => a + (s.values[c] ?? 0), 0))}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
