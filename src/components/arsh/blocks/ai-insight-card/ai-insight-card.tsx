import { useId } from "react";
import { ChevronUp, Sparkles } from "lucide-react";
import { ClaudeLogo, StripeLogo } from "./brand-icons";
import { InsightChart } from "./chart";
import { InsightPanel } from "./panel";
import { DeltaPill } from "./parts";
import { sampleFollowUps, sampleInsight, sampleMetric } from "./sample-data";
import { useInsight } from "./use-insight";
import { formatMoneyK, type AiInsightCardProps } from "./types";

export type {
  AiInsightCardProps,
  Insight,
  InsightDriver,
  InsightFollowUp,
  InsightLabels,
  InsightMeta,
  InsightMetric,
  InsightSegment,
} from "./types";

export function AiInsightCard(props: AiInsightCardProps) {
  const {
    metric = sampleMetric,
    insight = sampleInsight,
    followUps = sampleFollowUps,
    explain,
    onExplain,
    thinkingLabel = "Reading invoices and renewals",
    labels,
    className = "",
  } = props;
  const autoPlay = props.autoPlay ?? !explain;
  const source =
    props.source === undefined
      ? { label: "Stripe billing, 1,284 invoices", icon: <StripeLogo size={14} /> }
      : props.source;
  const model =
    props.model === undefined
      ? { label: "Claude Sonnet 5.5", icon: <ClaudeLogo size={14} /> }
      : props.model;
  const panelId = useId();
  const state = useInsight({ metric, insight, followUps, explain, onExplain, autoPlay });
  const { phase, answer } = state;
  const open = phase !== "closed";
  const busy = phase === "thinking" || phase === "streaming";
  const format = metric.format ?? formatMoneyK;
  const pct = ((metric.value - metric.previous) / metric.previous) * 100;
  const pctGood = metric.lowerIsBetter ? pct <= 0 : pct >= 0;

  let seen = 0;
  const renderedWords = state.words.map((word, i) => {
    const isWord = Boolean(word.text.trim());
    const visible = !isWord || seen < state.revealed;
    if (isWord) seen++;
    return { ...word, visible, key: i };
  });

  return (
    <div className={`@container mx-auto w-full max-w-[640px] ${className}`}>
      <section
        ref={(el) => {
          state.rootRef.current = el;
        }}
        aria-label={`${metric.label}, ${metric.period}`}
        className="rounded-3xl border border-border bg-surface p-5 text-[13px] leading-5 tracking-[-0.005em] text-foreground @max-[460px]:rounded-none @max-[460px]:border-0 @max-[460px]:bg-transparent"
      >
        <div className="flex h-8 items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2">
            <h3 className="truncate text-[13px] leading-[14px] font-medium">
              <bdi>{metric.label}</bdi>
            </h3>
            <span className="text-xs whitespace-nowrap text-muted">
              <bdi>{metric.period}</bdi>
            </span>
          </div>
          <button
            type="button"
            aria-expanded={open}
            aria-controls={panelId}
            onClick={() =>
              busy ? state.stop() : open ? state.hide() : state.pressExplain()
            }
            className="flex h-8 w-24 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-[13px] border border-border-subtle bg-surface px-3 text-[13px] font-medium whitespace-nowrap transition-colors hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none"
          >
            {phase === "closed" ? (
              <>
                <Sparkles size={14} aria-hidden="true" className="text-accent" />
                {labels?.explain ?? "Explain"}
              </>
            ) : busy ? (
              <>
                <span aria-hidden="true" className="size-2 rounded-[2px] bg-foreground" />
                {labels?.stop ?? "Stop"}
              </>
            ) : (
              <>
                <ChevronUp size={14} aria-hidden="true" />
                {labels?.hide ?? "Hide"}
              </>
            )}
          </button>
        </div>

        <div className="mt-1 flex h-[29px] items-center gap-2">
          <span dir="ltr" className="text-xl leading-[26px] font-medium tabular-nums">
            {format(metric.value)}
          </span>
          <DeltaPill good={pctGood} pad="px-2">
            {`${pct < 0 ? "−" : "+"}${Math.abs(pct).toFixed(1)}%`}
          </DeltaPill>
          {metric.comparisonLabel && (
            <span className="truncate text-muted">
              <bdi>{metric.comparisonLabel}</bdi>
            </span>
          )}
          {metric.legend && (
            <span className="ms-auto flex shrink-0 items-center gap-3 text-xs text-muted @max-[460px]:hidden">
              <span className="flex items-center gap-1.5">
                <i aria-hidden="true" className="h-0.5 w-3 rounded-[1px] bg-accent" />
                <bdi>{metric.legend.current}</bdi>
              </span>
              <span className="flex items-center gap-1.5">
                <i
                  aria-hidden="true"
                  className="h-0 w-3 border-t border-dashed border-muted"
                />
                <bdi>{metric.legend.previous}</bdi>
              </span>
            </span>
          )}
        </div>

        <div className="mt-3">
          <InsightChart
            metric={metric}
            onInteract={state.interact}
            annotations={answer.drivers.map((driver) => ({
              driver,
              state:
                !open || phase === "thinking" || phase === "error"
                  ? ("hidden" as const)
                  : state.activeDriver === driver.id
                    ? ("active" as const)
                    : state.readDrivers.has(driver.id)
                      ? ("read" as const)
                      : ("hidden" as const),
            }))}
          />
        </div>
        <div className="mt-2 flex items-center justify-between gap-3 text-xs leading-4 text-muted">
          <span>
            <bdi>{metric.points[0]}</bdi>
          </span>
          <span>
            <bdi>{metric.points[metric.points.length - 1]}</bdi>
          </span>
        </div>

        <InsightPanel
          phase={phase}
          panelId={panelId}
          answer={answer}
          words={renderedWords}
          activeDriver={state.activeDriver}
          readDrivers={state.readDrivers}
          activeFollowUp={state.activeFollowUp}
          followUps={followUps}
          thinkingLabel={thinkingLabel}
          labels={labels}
          source={source}
          model={model}
          lowerIsBetter={metric.lowerIsBetter}
          onFollowUp={state.pressFollowUp}
          onRetry={state.retry}
        />
        <span aria-live="polite" className="sr-only">
          {state.announcement}
        </span>
      </section>
    </div>
  );
}

export default AiInsightCard;
