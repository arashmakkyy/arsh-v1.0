import { useId, type KeyboardEvent, type PointerEvent } from "react";
import { REVENUE_MONTHS, fmtK } from "./data";
import { areaPath, bandPath, clamp, smoothPath, ticksFor, type Pt } from "./geometry";
import { cn } from "./cn";

export interface AnimState {
  start: number; end: number; lo: number; hi: number;
  fNew: number; fExp: number; fChurn: number; compare: number;
}

interface Props {
  width: number;
  height: number;
  anim: AnimState;
  range: [number, number];
  enabled: Record<string, boolean>;
  compare: boolean;
  scrub: number | null;
  onScrub: (i: number | null) => void;
  summaryId: string;
  summary: string;
}

export const PLOT_X = 48;

export function RevenueChart({ width: W, height: H, anim, range, enabled, compare, scrub, onScrub, summaryId, summary }: Props) {
  const clipId = useId().replace(/:/g, "");
  const [start, end] = range;
  const n = end - start + 1;
  const plotTop = 8;
  const plotBottom = H - 28;
  const x = (i: number) => PLOT_X + ((i - anim.start) / Math.max(1, anim.end - anim.start)) * (W - PLOT_X);
  const y = (v: number) => plotTop + ((anim.hi - v) / (anim.hi - anim.lo)) * (plotBottom - plotTop);
  const idx = REVENUE_MONTHS.map((_, i) => i).filter((i) => i >= Math.floor(anim.start) - 1 && i <= Math.ceil(anim.end) + 1);
  const newPts: Pt[] = idx.map((i) => ({ x: x(i), y: y(anim.fNew * REVENUE_MONTHS[i]!.newMrr) }));
  const expPts: Pt[] = idx.map((i) => ({ x: x(i), y: y(anim.fNew * REVENUE_MONTHS[i]!.newMrr + anim.fExp * REVENUE_MONTHS[i]!.expansion) }));
  const churnPts: Pt[] = idx.map((i) => ({ x: x(i), y: y(-anim.fChurn * REVENUE_MONTHS[i]!.churn) }));
  const zeroY = y(0);
  const prevIdx = idx.filter((i) => i - n >= 0);
  const prevTop: Pt[] = prevIdx.map((i) => {
    const m = REVENUE_MONTHS[i - n]!;
    return { x: x(i), y: y(anim.fNew * m.newMrr + anim.fExp * m.expansion) };
  });
  const prevChurn: Pt[] = prevIdx.map((i) => ({ x: x(i), y: y(-anim.fChurn * REVENUE_MONTHS[i - n]!.churn) }));
  const step = compare || n > 12 || W < 560 ? 50 : 25;
  const ticks = ticksFor(anim.lo, anim.hi, step);
  const pitch = (W - PLOT_X) / Math.max(1, n - 1);
  const labelStep = pitch >= 44 ? 1 : Math.ceil(44 / pitch);
  const labelOffset = labelStep === 3 ? 1 : 0;
  const labels = REVENUE_MONTHS.map((m, i) => ({ m, i })).filter(
    ({ i }) => i >= start && i <= end && (i - start - labelOffset) % labelStep === 0,
  );
  const scrubMonth = scrub !== null ? REVENUE_MONTHS[scrub] : undefined;
  const scrubX = scrub !== null ? x(scrub) : 0;
  const tooltipFlip = scrubX > W - 240;

  const pick = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const ratio = clamp((e.clientX - r.left) / Math.max(1, r.width), 0, 1);
    onScrub(Math.round(start + ratio * (end - start)));
  };
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const cur = scrub ?? end;
    const rtl = typeof document !== "undefined" && document.documentElement.dir === "rtl";
    const fwd = rtl ? "ArrowLeft" : "ArrowRight";
    const back = rtl ? "ArrowRight" : "ArrowLeft";
    if (e.key === fwd) onScrub(clamp(cur + 1, start, end));
    else if (e.key === back) onScrub(clamp(cur - 1, start, end));
    else if (e.key === "Home") onScrub(start);
    else if (e.key === "End") onScrub(end);
    else if (e.key === "Escape") onScrub(null);
    else return;
    e.preventDefault();
  };

  return (
    <div className="relative w-full" dir="ltr" style={{ height: H }}>
      <svg width={W} height={H} role="img" aria-label={summary} aria-describedby={summaryId} className="block">
        <defs>
          <clipPath id={clipId}><rect x={PLOT_X} y={0} width={Math.max(0, W - PLOT_X)} height={plotBottom + 4} /></clipPath>
        </defs>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={PLOT_X} x2={W} y1={y(t)} y2={y(t)} strokeWidth={1} className={t === 0 ? "stroke-(--rev-baseline)" : "stroke-(--rev-grid)"} />
            <text x={PLOT_X - 10} y={y(t)} dy="0.35em" textAnchor="end" fontSize={12} className="fill-(--rev-muted)">
              {t === 0 ? "$0" : fmtK(t)}
            </text>
          </g>
        ))}
        <g clipPath={`url(#${clipId})`}>
          <path d={bandPath(expPts, newPts)} className="fill-(--rev-accent)" style={{ fillOpacity: "var(--rev-fill-exp)" }} />
          <path d={areaPath(newPts, zeroY)} className="fill-(--rev-accent)" style={{ fillOpacity: "var(--rev-fill-new)" }} />
          <path d={areaPath(churnPts, zeroY)} className="fill-(--rev-churn)" style={{ fillOpacity: "var(--rev-fill-churn)" }} />
          {anim.compare > 0.01 && prevTop.length > 1 && (
            <>
              <path d={smoothPath(prevTop)} fill="none" strokeWidth={1.5} strokeDasharray="2 4" strokeLinecap="round" opacity={anim.compare} className="stroke-(--rev-label)" />
              <path d={smoothPath(prevChurn)} fill="none" strokeWidth={1.5} strokeDasharray="2 4" strokeLinecap="round" opacity={anim.compare} className="stroke-(--rev-label)" />
            </>
          )}
          <path d={smoothPath(expPts)} fill="none" strokeWidth={1.5} className="stroke-(--rev-exp)" />
          <path d={smoothPath(churnPts)} fill="none" strokeWidth={1.5} className="stroke-(--rev-churn)" />
          <path d={smoothPath(newPts)} fill="none" strokeWidth={2} className="stroke-(--rev-accent)" />
          {scrubMonth && (
            <g>
              <line x1={scrubX} x2={scrubX} y1={plotTop} y2={plotBottom} strokeWidth={1} className="stroke-(--rev-cross)" />
              {enabled.expansion && <circle cx={scrubX} cy={y((enabled.new ? scrubMonth.newMrr : 0) + scrubMonth.expansion)} r={4} strokeWidth={2} className="fill-(--rev-exp) stroke-surface" />}
              {enabled.new && <circle cx={scrubX} cy={y(scrubMonth.newMrr)} r={4} strokeWidth={2} className="fill-(--rev-accent) stroke-surface" />}
              {enabled.churn && <circle cx={scrubX} cy={y(-scrubMonth.churn)} r={4} strokeWidth={2} className="fill-(--rev-churn) stroke-surface" />}
            </g>
          )}
        </g>
        {labels.map(({ m, i }) => (
          <text
            key={i}
            x={clamp(x(i), 62, W - 16)}
            y={H - 8}
            textAnchor="middle"
            fontSize={12}
            className="fill-(--rev-muted)"
          >
            {m.month === 0 ? m.year : m.short}
          </text>
        ))}
      </svg>
      <div
        role="slider"
        tabIndex={0}
        aria-label="Inspect a month"
        aria-valuemin={start}
        aria-valuemax={end}
        aria-valuenow={scrub ?? end}
        aria-valuetext={REVENUE_MONTHS[scrub ?? end]?.label}
        onPointerMove={(e) => { if (e.pointerType === "mouse") pick(e); }}
        onPointerDown={pick}
        onPointerLeave={(e) => { if (e.pointerType === "mouse") onScrub(null); }}
        onKeyDown={onKey}
        className="absolute top-0 cursor-crosshair touch-pan-y rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--rev-accent)"
        style={{ left: PLOT_X, width: Math.max(0, W - PLOT_X), height: plotBottom }}
      />
      {scrubMonth && (
        <div
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute top-[14px] w-[204px] rounded-[14px] border border-(--rev-edge) bg-surface px-3 py-[10px]",
            "shadow-[0_16px_36px_-10px_color-mix(in_oklab,var(--foreground)_16%,transparent),0_2px_8px_-2px_color-mix(in_oklab,var(--foreground)_5%,transparent)]",
          )}
          style={{ left: tooltipFlip ? scrubX - 218 : scrubX + 14 }}
        >
          <p className="text-[13px] font-medium leading-[18.85px] tracking-[-0.065px]">{scrubMonth.label}</p>
          <dl className="mt-2 text-[12px] leading-[17.4px] tracking-[-0.065px]">
            {enabled.new && <TipRow dot="bg-(--rev-accent)" label="New" value={fmtK(scrubMonth.newMrr)} />}
            {enabled.expansion && <TipRow dot="bg-(--rev-exp-dot)" label="Expansion" value={fmtK(scrubMonth.expansion)} />}
            {enabled.churn && <TipRow dot="bg-(--rev-churn)" label="Churn" value={fmtK(-scrubMonth.churn)} />}
            <div className="mt-1 flex items-center justify-between border-t border-(--rev-edge-soft) pt-1 font-medium text-foreground">
              <dt>Net new</dt>
              <dd className="tabular-nums">{fmtK(scrubMonth.netNew)}</dd>
            </div>
          </dl>
        </div>
      )}
    </div>
  );
}

function TipRow({ dot, label, value }: { dot: string; label: string; value: string }) {
  return (
    <div className="flex h-[22px] items-center justify-between">
      <dt className="flex items-center gap-2 font-medium text-(--rev-label)">
        <span aria-hidden="true" className={cn("size-2 shrink-0 rounded-full", dot)} />
        {label}
      </dt>
      <dd className="tabular-nums text-foreground">{value}</dd>
    </div>
  );
}
