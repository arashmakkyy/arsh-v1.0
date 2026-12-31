import { useEffect, useId, useMemo, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { REVENUE_MONTHS, computeKpis, fmtK, fmtMrr, fmtPct, rangeLabel } from "./data";
import { domainFor } from "./geometry";
import { RevenueChart, type AnimState } from "./chart";
import { RevenueBrush } from "./brush";
import { CompareSwitch, Delta, RangePill, RollingNumber, SeriesToggles, type SeriesDef } from "./parts";
import { cn } from "./cn";
import { motionTokens } from "./motion";

export interface RevenueExplorerProps {
  className?: string;
}

const LAST = REVENUE_MONTHS.length - 1;

function targetAnim(range: [number, number], enabled: Record<string, boolean>, compare: boolean): AnimState {
  const [start, end] = range;
  const n = end - start + 1;
  let max = 0;
  let min = 0;
  for (let i = start; i <= end; i++) {
    const m = REVENUE_MONTHS[i]!;
    max = Math.max(max, (enabled.new ? m.newMrr : 0) + (enabled.expansion ? m.expansion : 0));
    if (enabled.churn) min = Math.min(min, -m.churn);
    if (compare && i - n >= 0) {
      const p = REVENUE_MONTHS[i - n]!;
      max = Math.max(max, (enabled.new ? p.newMrr : 0) + (enabled.expansion ? p.expansion : 0));
      if (enabled.churn) min = Math.min(min, -p.churn);
    }
  }
  const [lo, hi] = domainFor(max, min);
  return {
    start, end, lo, hi,
    fNew: enabled.new ? 1 : 0,
    fExp: enabled.expansion ? 1 : 0,
    fChurn: enabled.churn ? 1 : 0,
    compare: compare ? 1 : 0,
  };
}

const TOKENS = [
  "[--rev-accent:var(--accent)] dark:[--rev-accent:oklch(from_var(--accent)_calc(l_+_0.05)_c_h)]",
  "[--rev-accent-ink:var(--accent)] dark:[--rev-accent-ink:oklch(from_var(--accent)_calc(min(l_+_0.17,0.9))_calc(c_-_0.01)_h)]",
  "[--rev-exp:color-mix(in_oklab,var(--rev-accent)_42%,var(--surface))] dark:[--rev-exp:color-mix(in_oklab,var(--rev-accent)_52%,var(--background))]",
  "[--rev-exp-dot:color-mix(in_oklab,var(--rev-accent)_34%,var(--surface))] dark:[--rev-exp-dot:color-mix(in_oklab,var(--rev-accent)_45%,var(--background))]",
  "[--rev-churn:oklch(from_var(--danger)_calc(l_+_0.01)_calc(c_+_0.03)_calc(h_+_15))]",
  "[--rev-good:oklch(from_var(--success)_calc(l_+_0.02)_calc(c_+_0.045)_calc(h_-_12))]",
  "[--rev-bad:var(--rev-churn)]",
  "[--rev-label:color-mix(in_oklab,var(--foreground)_66%,var(--surface))]",
  "[--rev-muted:color-mix(in_oklab,var(--foreground)_56.5%,var(--surface))]",
  "[--rev-edge:var(--border)] [--rev-grid:var(--border)]",
  "[--rev-edge-soft:color-mix(in_oklab,var(--foreground)_4%,var(--surface))]",
  "[--rev-baseline:color-mix(in_oklab,var(--foreground)_18%,var(--surface))]",
  "[--rev-cross:color-mix(in_oklab,var(--foreground)_22%,var(--surface))]",
  "[--rev-track:var(--control-track)]",
  "[--rev-highlight:color-mix(in_oklab,var(--accent)_8%,var(--surface))] dark:[--rev-highlight:color-mix(in_oklab,var(--accent)_30%,var(--background))]",
  "[--rev-fill-new:0.16] dark:[--rev-fill-new:0.24]",
  "[--rev-fill-exp:0.07] dark:[--rev-fill-exp:0.12]",
  "[--rev-fill-churn:0.1] dark:[--rev-fill-churn:0.16]",
  "[--rev-dim:color-mix(in_oklab,var(--surface)_72%,transparent)]",
  "[--rev-window:color-mix(in_oklab,var(--accent)_7%,transparent)] dark:[--rev-window:color-mix(in_oklab,var(--accent)_14%,transparent)]",
  "[--rev-window-edge:color-mix(in_oklab,var(--accent)_35%,var(--surface))] dark:[--rev-window-edge:color-mix(in_oklab,var(--accent)_50%,var(--background))]",
].join(" ");

export function RevenueExplorer({ className }: RevenueExplorerProps) {
  const [range, setRange] = useState<[number, number]>([12, LAST]);
  const [enabled, setEnabled] = useState<Record<string, boolean>>({ new: true, expansion: true, churn: true });
  const [compare, setCompare] = useState(false);
  const [scrub, setScrub] = useState<number | null>(null);
  const [width, setWidth] = useState(608);
  const wrapRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const summaryId = useId();
  const target = useMemo(() => targetAnim(range, enabled, compare), [range, enabled, compare]);
  const [anim, setAnim] = useState<AnimState>(() => targetAnim([12, LAST], { new: true, expansion: true, churn: true }, false));
  const animRef = useRef(anim);
  const instantRef = useRef(false);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setWidth(el.clientWidth));
    ro.observe(el);
    setWidth(el.clientWidth);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (reduced || instantRef.current) {
      instantRef.current = false;
      animRef.current = target;
      setAnim(target);
      return;
    }
    const from = animRef.current;
    const t0 = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - t0) / (motionTokens.duration.slow * 1100));
      const e = 1 - Math.pow(1 - t, 3);
      const next = Object.fromEntries(
        Object.entries(target).map(([k, v]) => [k, from[k as keyof AnimState] + (v - from[k as keyof AnimState]) * e]),
      ) as unknown as AnimState;
      animRef.current = next;
      setAnim(next);
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, reduced]);

  const [start, end] = range;
  const kpis = computeKpis(start, end);
  const label = rangeLabel(start, end);
  const summary = `Stacked area chart of new, expansion and churned MRR, ${label}. MRR reached ${fmtMrr(kpis.mrr)} and net new MRR averaged ${fmtK(kpis.netAvg)} a month.`;
  const preset = end === LAST && [3, 6, 12, 24].includes(end - start + 1) ? end - start + 1 : null;
  const chartHeight = width < 560 ? 196 : 256;

  const applyRange = (s: number, e: number, instant: boolean) => {
    instantRef.current = instant;
    setRange([s, e]);
    setScrub((cur) => (cur !== null && (cur < s || cur > e) ? null : cur));
  };

  return (
    <section aria-label="Recurring revenue" className={cn("@container text-[13px] leading-[18.85px] tracking-[-0.065px] text-foreground", TOKENS, className)}>
      <div className="grid grid-cols-[minmax(0,1fr)] px-5 pb-5 pt-4 @max-[559px]:px-4 @max-[559px]:pb-4">
        <header className="flex items-center justify-between gap-4 @max-[559px]:flex-col @max-[559px]:items-stretch @max-[559px]:gap-3">
          <div>
            <h2 className="font-[family-name:var(--font-display)] text-[15px] font-medium leading-[16.5px]">Recurring revenue</h2>
            <p className="mt-[2px] text-(--rev-muted)"><bdi dir="ltr">{label}</bdi></p>
          </div>
          <RangePill value={preset} onChange={(n) => applyRange(LAST - n + 1, LAST, false)} />
        </header>

        <dl className="mt-5 grid grid-cols-3 @max-[559px]:mt-4 @max-[559px]:grid-cols-1">
          <Kpi label="MRR" value={fmtMrr(kpis.mrr)} first>
            <Delta good={kpis.mrrChange >= 0} down={kpis.mrrChange < 0}>{fmtPct(kpis.mrrChange)}</Delta>
            <span className="text-(--rev-muted)"><bdi dir="ltr">since {kpis.mrrSince}</bdi></span>
          </Kpi>
          <Kpi label="Net new per month" value={fmtK(kpis.netAvg)}>
            <Delta good={kpis.netChange >= 0} down={kpis.netChange < 0}>{fmtPct(kpis.netChange)}</Delta>
            <span className="text-(--rev-muted)"><bdi dir="ltr">{kpis.prevLabel}</bdi></span>
          </Kpi>
          <Kpi label="Churn rate" value={`${kpis.churnRate.toFixed(2)}%`}>
            <Delta good={kpis.churnDelta <= 0} down={kpis.churnDelta < 0}>
              {`${kpis.churnDelta >= 0 ? "+" : "−"}${Math.abs(kpis.churnDelta).toFixed(2)} pts`}
            </Delta>
            <span className="text-(--rev-muted)"><bdi dir="ltr">{kpis.prevLabel}</bdi></span>
          </Kpi>
        </dl>

        <div className="mt-5 flex items-center justify-between gap-3 @max-[559px]:mt-4 @max-[559px]:flex-wrap @max-[559px]:gap-y-2">
          <SeriesToggles enabled={enabled} onToggle={(id: SeriesDef["id"]) => setEnabled((cur) => ({ ...cur, [id]: !cur[id] }))} />
          <CompareSwitch on={compare} onChange={setCompare} label="Compare periods" />
        </div>

        <div ref={wrapRef} className="mt-[14px] min-w-0">
          <RevenueChart
            width={width}
            height={chartHeight}
            anim={anim}
            range={range}
            enabled={enabled}
            compare={compare}
            scrub={scrub}
            onScrub={setScrub}
            summaryId={summaryId}
            summary={summary}
          />
        </div>
        <div className="mt-3">
          <RevenueBrush width={width} range={range} onRange={applyRange} />
        </div>

        <p id={summaryId} aria-live="polite" className="sr-only">{summary}</p>
        <div className="sr-only">
          <table>
            <caption>Monthly MRR movements, {label}</caption>
            <thead><tr><th>Month</th><th>New</th><th>Expansion</th><th>Churn</th><th>Net new</th><th>MRR</th></tr></thead>
            <tbody>
              {REVENUE_MONTHS.slice(start, end + 1).map((m) => (
                <tr key={m.label}>
                  <th>{m.label}</th><td>{fmtK(m.newMrr)}</td><td>{fmtK(m.expansion)}</td>
                  <td>{fmtK(-m.churn)}</td><td>{fmtK(m.netNew)}</td><td>{fmtMrr(m.mrr)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

function Kpi({ label, value, first, children }: { label: string; value: string; first?: boolean; children: React.ReactNode }) {
  return (
    <div
      className={cn(
        "min-w-0 @max-[559px]:grid @max-[559px]:grid-cols-[1fr_auto] @max-[559px]:items-center @max-[559px]:gap-x-3 @max-[559px]:py-3",
        first ? "pe-5 @max-[559px]:pe-0 @max-[559px]:pt-0" : "border-s border-(--rev-edge) px-5 @max-[559px]:border-s-0 @max-[559px]:border-t @max-[559px]:px-0",
      )}
    >
      <dt className="font-medium text-(--rev-label)">{label}</dt>
      <dd className="mt-1 text-[20px] font-medium leading-[25px] @max-[559px]:col-start-2 @max-[559px]:row-span-2 @max-[559px]:row-start-1 @max-[559px]:mt-0">
        <RollingNumber value={value} />
      </dd>
      <dd className="mt-[2px] flex flex-wrap items-center gap-x-1 gap-y-[2px] text-[12px] leading-[17.4px] @max-[559px]:col-start-1">
        {children}
      </dd>
    </div>
  );
}
