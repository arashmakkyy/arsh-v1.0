"use client";

import { Check, Pause, Play, RotateCcw } from "lucide-react";
import { CompareSwitch, DraftSlider } from "./controls";
import { fill } from "./engine";
import { Columns, OutputLine, RollingNumber } from "./parts";
import type { SpeculativeDecodingProps } from "./types";
import { useRun } from "./use-run";

export function SpeculativeDecoding(props: SpeculativeDecodingProps) {
  const run = useRun(props);
  const {
    labels, reduced, draftLength, compare, playing, announcement, rootRef,
    plan, done, targetDone, round, phase, progress, completed, landedCount,
    stats, targetCount, disabled, statusText, summary, passLabel,
    restart, togglePlay, changeLength, changeCompare,
    title, draftLabel, draftDetail, targetLabel, targetDetail, status, onRetry,
  } = run;
  return (
    <div
      ref={rootRef}
      role="group"
      aria-label={title}
      className={`@container ${props.className ?? ""}`}
      style={
        {
          "--sd-draft": "var(--tone-orchid)",
          "--sd-target":
            "light-dark(var(--accent), oklch(from var(--accent) max(l, 0.63) c h))",
          ...props.style,
        } as React.CSSProperties
      }
    >
      <div className="rounded-3xl border border-(--border) bg-(--surface) p-5 text-[13px] text-(--foreground) @max-[560px]:border-transparent @max-[560px]:bg-transparent @max-[560px]:p-1">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-sm leading-[1.35] font-medium">{title}</p>
            <p
              className={`mt-0.5 flex min-h-[18.8px] items-center gap-1.5 text-[13px] text-(--text-secondary) @max-[560px]:min-h-[37.6px] @max-[560px]:items-start ${
                status === "loading" ? "animate-pulse" : ""
              } ${status === "error" ? "text-(--danger)" : ""}`}
            >
              {done && !(compare && !targetDone) && status === "ready" ? (
                <Check size={16} className="shrink-0 text-(--success)" />
              ) : null}
              <bdi>{statusText}</bdi>
              {status === "error" && onRetry ? (
                <button
                  type="button"
                  onClick={onRetry}
                  className="ms-1 shrink-0 rounded-full border border-(--border) px-2.5 py-0.5 font-medium text-(--foreground) outline-none focus-visible:ring-2 focus-visible:ring-(--focus-outline)"
                >
                  {labels.retry}
                </button>
              ) : null}
            </p>
          </div>
          <div className="flex shrink-0 gap-2">
            {[
              {
                label: playing ? labels.pause : labels.play,
                icon: playing ? <Pause size={14} /> : <Play size={14} />,
                action: togglePlay,
              },
              { label: labels.restart, icon: <RotateCcw size={14} />, action: () => restart() },
            ].map((button) => (
              <button
                key={button.label}
                type="button"
                aria-label={button.label}
                disabled={disabled}
                onClick={button.action}
                className="flex size-8 items-center justify-center rounded-full border border-(--border) text-(--foreground) transition-colors outline-none hover:bg-(--surface-muted) focus-visible:ring-2 focus-visible:ring-(--focus-outline) disabled:opacity-50"
              >
                {button.icon}
              </button>
            ))}
          </div>
        </div>

        <div className={`mt-[18px] ${disabled ? "opacity-50" : ""}`}>
          <div className="grid grid-cols-[120px_1fr] gap-4 @max-[560px]:block">
            <div className="flex flex-col gap-2 @max-[560px]:mb-3 @max-[560px]:flex-row @max-[560px]:gap-5">
              {[
                { name: draftLabel, detail: draftDetail, color: "var(--sd-draft)", size: 6 },
                { name: targetLabel, detail: targetDetail, color: "var(--sd-target)", size: 10 },
              ].map((lane) => (
                <div key={lane.name} className="flex h-8 items-start gap-2.5 @max-[560px]:h-auto @max-[560px]:items-center">
                  <span
                    className="mt-[11px] shrink-0 rounded-full @max-[560px]:mt-0"
                    style={{ width: lane.size, height: lane.size, background: lane.color }}
                  />
                  <span className="leading-tight">
                    <span className="block text-[13px] leading-[1.2] font-medium">{lane.name}</span>
                    <span className="block text-xs leading-[1.2] text-(--text-muted) @max-[560px]:hidden">
                      {lane.detail}
                    </span>
                  </span>
                </div>
              ))}
            </div>
            <div className="min-h-[72px]">
              {done ? (
                <div className="flex flex-col gap-2 text-[13px] text-(--text-secondary)">
                  <p className="flex h-8 items-center">
                    <bdi>{fill(labels.draftedSummary, { drafted: stats.drafted, accepted: stats.accepted })}</bdi>
                  </p>
                  <p className="flex h-8 items-center">
                    <bdi>{fill(labels.passesSummary, { passes: stats.passes, tokens: stats.tokens })}</bdi>
                  </p>
                </div>
              ) : (
                <Columns round={round} phase={phase} progress={progress} reduced={reduced} />
              )}
            </div>
          </div>
        </div>

        <div className="mt-[18px] border-t border-(--border) pt-[18px]">
          <div className="grid grid-cols-[120px_1fr] gap-4 @max-[560px]:block">
            <div className="pt-[3px] @max-[560px]:flex @max-[560px]:items-baseline @max-[560px]:justify-between @max-[560px]:pt-0">
              <p className="text-[13px] leading-[1.3] font-medium">
                {compare ? labels.speculative : labels.output}
              </p>
              <p className="flex items-center gap-1 text-xs leading-[1.3] text-(--text-muted)">
                {done ? <Check size={14} className="text-(--success)" /> : null}
                <bdi>{passLabel(completed)}</bdi>
              </p>
            </div>
            <OutputLine answer={plan.answer} writers={plan.writers} landed={landedCount} reduced={reduced} />
          </div>
          {compare ? (
            <div className="mt-4 grid grid-cols-[120px_1fr] gap-4 @max-[560px]:block">
              <div className="pt-[3px] @max-[560px]:flex @max-[560px]:items-baseline @max-[560px]:justify-between @max-[560px]:pt-0">
                <p className="text-[13px] leading-[1.3] font-medium">{labels.targetOnly}</p>
                <p className="flex items-center gap-1 text-xs leading-[1.3] text-(--text-muted)">
                  {targetDone ? <Check size={14} className="text-(--success)" /> : null}
                  <bdi>{passLabel(targetCount)}</bdi>
                </p>
              </div>
              <OutputLine
                answer={plan.answer}
                writers={plan.answer.map(() => "target" as const)}
                landed={targetCount}
                reduced={reduced}
              />
            </div>
          ) : null}
        </div>

        <div className="mt-[18px] border-t border-(--border) pt-[18px]">
          <dl className="grid grid-cols-3 gap-4">
            {[
              {
                label: labels.faster,
                value: completed ? stats.speedup.toFixed(1) : null,
                suffix: "×",
                spoken: fill(labels.times, { value: stats.speedup.toFixed(1) }),
              },
              {
                label: labels.accepted,
                value: completed ? String(Math.round(stats.acceptance * 100)) : null,
                suffix: "%",
                spoken: fill(labels.percent, { value: Math.round(stats.acceptance * 100) }),
              },
              {
                label: labels.tokensPerPass,
                value: completed ? stats.tokensPerPass.toFixed(1) : null,
                suffix: undefined,
                spoken: stats.tokensPerPass.toFixed(1),
              },
            ].map((stat) => (
              <div key={stat.label}>
                <dd className="text-sm leading-[1.2] font-medium">
                  <RollingNumber value={stat.value} suffix={stat.suffix} spoken={stat.spoken} reduced={reduced} />
                </dd>
                <dt className="mt-0.5 text-xs leading-[1.45] font-medium text-(--text-muted)">{stat.label}</dt>
              </div>
            ))}
          </dl>
          <div className="mt-4 flex items-end justify-between gap-6 @max-[560px]:flex-col @max-[560px]:items-start @max-[560px]:gap-2">
            {props.rounds ? (
              <span />
            ) : (
              <DraftSlider
                value={draftLength}
                disabled={disabled}
                label={labels.draftLength}
                valueLabel={labels.tokens}
                onChange={changeLength}
              />
            )}
            <CompareSwitch checked={compare} disabled={disabled} label={labels.compare} onChange={changeCompare} />
          </div>
        </div>
        <p className="sr-only">{summary}</p>
        <p aria-live="polite" className="sr-only">{announcement}</p>
      </div>
    </div>
  );
}
