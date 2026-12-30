import { useRef } from "react";
import { cn } from "./cn";
import { Delta, GhostKey, GREEN } from "./parts";
import type { EvalRunRecord, EvalSuiteLabels } from "./types";

export interface SummaryProps {
  labels: EvalSuiteLabels;
  phase: "idle" | "running" | "done" | "failed";
  score: number | null;
  baselineScore: number;
  baselineVersion: string;
  candidateVersion: string;
  scored: number;
  total: number;
  runs: EvalRunRecord[];
  currentScore: number | null;
  selected: number;
  onSelect: (index: number) => void;
  costText: string;
  timeText: string;
  estimate: boolean;
}

export function Summary(p: SummaryProps) {
  const { labels } = p;
  const points = [
    ...p.runs.slice(-7),
    ...(p.currentScore !== null
      ? [{ id: "__current", label: p.candidateVersion, score: p.currentScore }]
      : []),
  ];
  const slots = Math.max(points.length, Math.min(8, p.runs.length + 1));
  const scores = points.map((r) => r.score);
  const min = Math.min(...scores) - 1.2;
  const max = Math.max(...scores) + 1.2;
  const xy = points.map((r, i) => ({
    x: slots > 1 ? (i / (slots - 1)) * 100 : 0,
    y: 40 - ((r.score - min) / Math.max(1, max - min)) * 34 - 3,
    r,
  }));
  const sel = Math.min(p.selected, points.length - 1);
  const selRun = points[sel];
  const isBaseline = sel === p.runs.slice(-7).length - 1 && p.currentScore === null
    ? true
    : selRun?.id === p.runs[p.runs.length - 1]?.id;
  const readout = selRun
    ? `${selRun.label}${isBaseline && selRun.id !== "__current" ? ` ${labels.baselineWord}` : ""} · ${selRun.score.toFixed(1)}%${selRun.date ? ` · ${selRun.date}` : ""}`
    : "";
  const plotRef = useRef<HTMLDivElement>(null);

  const onKey = (e: React.KeyboardEvent) => {
    const rtl = getComputedStyle(plotRef.current as Element).direction === "rtl";
    const fwd = rtl ? "ArrowLeft" : "ArrowRight";
    const back = rtl ? "ArrowRight" : "ArrowLeft";
    if (e.key === fwd) p.onSelect(Math.min(points.length - 1, sel + 1));
    else if (e.key === back) p.onSelect(Math.max(0, sel - 1));
    else if (e.key === "Home") p.onSelect(0);
    else if (e.key === "End") p.onSelect(points.length - 1);
    else if (e.key === "Escape") p.onSelect(points.length - 1);
    else return;
    e.preventDefault();
  };

  return (
    <div className="grid grid-cols-1 gap-x-8 ps-[22px] pe-5 max-[480px]:ps-[18px] max-[480px]:pe-4 pt-[18px] pb-5 min-[421px]:grid-cols-2 min-[621px]:grid-cols-[220.8px_1fr_157.8px]">
      <div>
        <div className="flex h-5 items-baseline gap-2 text-[13px] text-secondary">
          {p.phase === "running" ? (
            <>
              <span>{labels.scoring}</span>
              <bdi dir="ltr" className="text-muted tabular-nums">
                {p.scored} of {p.total}
              </bdi>
            </>
          ) : (
            labels.score
          )}
        </div>
        <div className="mt-1 flex h-10 items-center gap-2.5">
          {p.score === null ? (
            <span className="text-sm text-muted">{labels.notRunYet}</span>
          ) : (
            <>
              <span className="text-xl leading-7 font-medium tabular-nums">
                <bdi dir="ltr">{p.score.toFixed(1)}</bdi>
                <span className="ms-0.5 text-sm font-medium text-secondary">%</span>
              </span>
              {p.phase === "done" ? (
                <Delta value={p.score - p.baselineScore} suffix={labels.pts} className="text-sm" />
              ) : null}
            </>
          )}
        </div>
        <div className="flex items-center gap-1.5 text-[13px] text-secondary">
          <GhostKey />
          <bdi dir="ltr">
            {p.baselineVersion} {labels.scored} {p.baselineScore.toFixed(1)}%
          </bdi>
        </div>
      </div>

      <div className="mt-4 max-[420px]:order-2 max-[420px]:mt-[21px] min-[421px]:col-span-2 min-[621px]:col-span-1 min-[621px]:mt-0">
        <div className="flex h-5 items-baseline justify-between gap-2">
          <span className="text-[13px] text-secondary">
            {labels.lastRuns.replace("{count}", String(slots))}
          </span>
          <bdi dir="ltr" className="text-xs text-muted tabular-nums">
            {readout}
          </bdi>
        </div>
        <div
          ref={plotRef}
          role="slider"
          tabIndex={0}
          aria-label="Run history"
          aria-valuemin={0}
          aria-valuemax={points.length - 1}
          aria-valuenow={sel}
          aria-valuetext={readout}
          onKeyDown={onKey}
          className="relative mx-[5px] mt-3 h-10 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
        >
          <div className="absolute inset-0 rtl:-scale-x-100">
          <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden>
            {xy.length > 1 ? (
              <polyline
                points={xy.map((pt) => `${pt.x},${pt.y}`).join(" ")}
                fill="none"
                stroke="var(--accent)"
                strokeWidth={1.6}
                vectorEffect="non-scaling-stroke"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
            ) : null}
            {p.currentScore !== null && xy.length > 1 ? (
              <line
                x1={xy[xy.length - 2]?.x}
                y1={xy[xy.length - 2]?.y}
                x2={xy[xy.length - 1]?.x}
                y2={xy[xy.length - 1]?.y}
                stroke={GREEN}
                strokeWidth={1.6}
                vectorEffect="non-scaling-stroke"
                strokeLinecap="round"
              />
            ) : null}
            {p.currentScore === null ? (
              <line
                x1={99.9}
                y1={0}
                x2={99.9}
                y2={40}
                stroke="var(--border-strong)"
                strokeWidth={1}
                strokeDasharray="3 2"
                vectorEffect="non-scaling-stroke"
              />
            ) : null}
          </svg>
          {xy.map((pt, i) => {
            const isBaselineDot = i === p.runs.slice(-7).length - 1;
            const isCurrent = pt.r.id === "__current";
            const big = isBaselineDot || isCurrent;
            return (
              <button
                key={pt.r.id}
                type="button"
                tabIndex={-1}
                aria-hidden
                onClick={() => p.onSelect(i)}
                className={cn(
                  "absolute -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent",
                  big ? "size-[9px]" : "size-[6px]",
                  i === sel && !big && "ring-1 ring-foreground/60",
                )}
                style={{
                  left: `${pt.x}%`,
                  top: pt.y,
                  boxShadow: isBaselineDot
                    ? "inset 0 0 0 1.5px var(--text-secondary)"
                    : isCurrent
                      ? "0 0 0 2px var(--surface)"
                      : undefined,
                }}
              />
            );
          })}
          </div>
        </div>
        <div className="mt-2 flex justify-between text-xs text-muted">
          <span>{points[0]?.label}</span>
          <span>{p.candidateVersion}</span>
        </div>
      </div>

      <dl className="mt-4 grid grid-cols-2 max-[420px]:order-3 max-[420px]:mt-5 min-[421px]:mt-0 min-[421px]:block">
        <div>
          <dt className="flex h-5 items-center text-[13px] font-medium text-secondary">
            {labels.cost}
          </dt>
          <dd
            className={cn(
              "mt-0.5 text-sm leading-[19.6px] tabular-nums",
              p.estimate ? "text-muted" : "font-medium",
            )}
          >
            <bdi dir="ltr">{p.costText}</bdi>
          </dd>
        </div>
        <div className="min-[421px]:mt-2.5">
          <dt className="flex h-5 items-center text-[13px] font-medium text-secondary">
            {labels.time}
          </dt>
          <dd
            className={cn(
              "mt-0.5 text-sm leading-[19.6px] tabular-nums",
              p.estimate ? "text-muted" : "font-medium",
            )}
          >
            <bdi dir="ltr">{p.timeText}</bdi>
          </dd>
        </div>
      </dl>
    </div>
  );
}
