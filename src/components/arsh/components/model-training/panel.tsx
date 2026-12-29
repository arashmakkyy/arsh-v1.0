import { Check } from "lucide-react";
import type { ResolvedConfig } from "./types";
import { clamp01, lossAt, type RunState } from "./geometry";

interface PanelProps {
  config: ResolvedConfig;
  state: RunState;
  chartWidth: number;
}

const ACCENT = "var(--mt-accent)";

export function Panel({ config: c, state, chartWidth }: PanelProps) {
  const w = Math.max(200, chartWidth);
  const pad = 2;
  const plotW = w - pad * 2 - 14;
  const yFor = (loss: number) => {
    const t = clamp01((loss - c.lossTo) / Math.max(0.01, c.lossFrom - c.lossTo));
    return 83 - t * 67;
  };
  const xFor = (epoch: number) => pad + ((epoch - 1) / Math.max(1, c.epochs - 1)) * plotW;
  const points = Array.from({ length: c.epochs }, (_, i) => i + 1);
  const fullPath = points
    .map((e, i) => `${i === 0 ? "M" : "L"} ${xFor(e).toFixed(1)} ${yFor(lossAt(e, c)).toFixed(1)}`)
    .join(" ");
  const drawn = clamp01((state.epochFloat - 0) / c.epochs);
  const headEpoch = Math.max(1, state.epochFloat);
  const valLoss = c.lossTo + 0.03;
  const showVal = state.evalState > 0;
  const tags = [
    { text: c.labels.waiting, on: state.evalState === 0, cls: "border-border bg-surface-muted text-secondary" },
    { text: c.labels.running, on: state.evalState === 1, cls: "border-accent/30 bg-accent/10 text-[var(--mt-accent)]" },
    { text: c.labels.passed, on: state.evalState === 2, cls: "border-success/30 bg-success/10 text-success" },
  ];
  const statCls = state.started ? "opacity-100" : "opacity-40";
  const metaCls = state.started ? "opacity-100" : "opacity-70";

  return (
    <div className="flex flex-col gap-4">
      <div className="flex gap-4">
        <div className="min-w-0 flex-1">
          <span className="block text-xs leading-[17.4px] text-muted">{c.labels.loss}</span>
          <span className={`block text-xl leading-[23px] @max-[560px]:text-lg font-medium tabular-nums transition-opacity ${statCls}`}>
            <bdi dir="ltr">{state.loss.toFixed(2)}</bdi>
          </span>
          <span className={`block truncate text-xs leading-[17.4px] text-secondary transition-opacity ${metaCls}`}>
            {state.started ? `Started at ${c.lossFrom.toFixed(2)}` : c.labels.noBatch}
          </span>
        </div>
        <div className="min-w-0 flex-1">
          <span className="block text-xs leading-[17.4px] text-muted">{c.labels.epoch}</span>
          <span className={`block text-xl leading-[23px] @max-[560px]:text-lg font-medium tabular-nums transition-opacity ${statCls}`}>
            <bdi dir="ltr">{state.stage >= 2 ? Math.max(1, Math.floor(state.epochFloat)) : 0}</bdi>
          </span>
          <span className={`block text-xs leading-[17.4px] text-secondary transition-opacity ${metaCls}`}>
            of {c.epochs}
          </span>
        </div>
      </div>

      <svg width={w} height={112} viewBox={`0 0 ${w} 112`} className="block max-w-full" aria-hidden="true" style={{ direction: "ltr" }}>
        {[0.75, 0.5, 0.25].map((f) => (
          <line key={f} x1={pad} x2={pad + plotW} y1={16 + f * 67} y2={16 + f * 67}
            stroke="var(--border)" strokeDasharray="1 4" />
        ))}
        <line x1={pad} x2={pad + plotW} y1={88} y2={88} stroke="var(--border-subtle)" />
        <path d={fullPath} fill="none" stroke={ACCENT} strokeWidth={1.75} strokeLinecap="round"
          pathLength={1} strokeDasharray={1} strokeDashoffset={1 - drawn}
          opacity={state.started ? 1 : 0} />
        {state.started && state.evalState === 0 && (
          <circle cx={xFor(headEpoch)} cy={yFor(state.loss)} r={3.5} fill={ACCENT}
            stroke="var(--background)" strokeWidth={2} />
        )}
        {showVal && (
        <g>
          <circle cx={xFor(c.epochs) + 10} cy={yFor(valLoss)} r={3.5}
            fill="var(--background)" stroke="var(--text-muted)" strokeWidth={1.5} />
          <text x={xFor(c.epochs) + 4} y={yFor(valLoss) - 8} fontSize={12}
            fill="var(--text-secondary)" textAnchor="end">
            Val {valLoss.toFixed(2)}
          </text>
        </g>
        )}
        <text x={pad} y={104} fontSize={12} fill="var(--text-secondary)">1</text>
        <text x={pad + plotW} y={104} fontSize={12} fill="var(--text-secondary)" textAnchor="end">
          {c.epochs}
        </text>
      </svg>

      <div className="flex items-center gap-3 border-t border-border-subtle pt-4">
        <span className="relative grid size-6 shrink-0 place-items-center" aria-hidden="true">
          <svg width={24} height={24} viewBox="0 0 24 24">
            <circle cx={12} cy={12} r={10.5} fill={state.evalState === 2 ? "color-mix(in oklab, var(--success) 12%, transparent)" : "none"}
              stroke={state.evalState === 2 ? "var(--success)" : state.evalState === 1 ? ACCENT : "var(--border-strong)"}
              strokeWidth={1.25}
              strokeDasharray={state.evalState === 1 ? "14 52" : undefined}
              className={state.evalState === 1 ? "origin-center animate-spin" : undefined} />
          </svg>
          {state.evalState === 2 && (
            <Check className="absolute size-3.5 text-success" strokeWidth={2.5} />
          )}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[13px] leading-[18.8px] font-medium">{c.labels.evaluation}</span>
          <span className="block text-xs leading-[17.4px] text-secondary">
            Target {c.target}%
          </span>
        </span>
        {state.evalState > 0 && (
          <span className="text-[13px] font-medium tabular-nums">
            <bdi dir="ltr">{state.evalScore.toFixed(1)}%</bdi>
          </span>
        )}
        <span className="relative grid shrink-0">
          {tags.map((tag) => (
            <span key={tag.text}
              className={`col-start-1 row-start-1 justify-self-end rounded-full border px-2 py-0.5 text-xs leading-[17px] font-medium whitespace-nowrap transition-opacity duration-300 ${tag.cls} ${tag.on ? "opacity-100" : "opacity-0"}`}>
              {tag.text}
            </span>
          ))}
        </span>
      </div>
    </div>
  );
}
