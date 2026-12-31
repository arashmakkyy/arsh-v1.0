import { useRef } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { SERIES } from "./data";
import { Chart } from "./chart";
import { METRICS, RANGES, changeIsUp, dateAt, formatChange } from "./geometry";
import { motionTokens, pickTransition } from "./motion";
import { ChangeText, RollingText, Segmented } from "./parts";
import type { MetricExplorerLabels, MetricId, RangeId } from "./types";

interface PanelProps {
  metricId: MetricId;
  rangeId: RangeId;
  scrub: number | null;
  labels: MetricExplorerLabels;
  onMetric: (id: MetricId) => void;
  onRange: (id: RangeId) => void;
  onScrub: (index: number | null) => void;
  onClose: () => void;
}

function SwapText({ textKey, children, className = "" }: { textKey: string; children: React.ReactNode; className?: string }) {
  const reduced = useReducedMotion();
  return (
    <span className={`relative block ${className}`}>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={textKey}
          initial={{ opacity: 0, y: reduced ? 0 : 4, filter: "blur(2px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          exit={{ opacity: 0, y: reduced ? 0 : -4, filter: "blur(2px)" }}
          transition={pickTransition(reduced, { duration: 0.18, ease: motionTokens.ease.enter })}
          className="block"
        >
          {children}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

export function Panel({ metricId, rangeId, scrub, labels, onMetric, onRange, onScrub, onClose }: PanelProps) {
  const reduced = useReducedMotion();
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const metric = METRICS.find((m) => m.id === metricId) ?? METRICS[0]!;
  const range = RANGES.find((r) => r.id === rangeId) ?? RANGES[0]!;
  const series = SERIES[metricId][rangeId];
  const active = scrub ?? series.current.length - 1;
  const currentValue = series.current[active] ?? 0;
  const previousValue = series.previous[active] ?? 0;
  const up = changeIsUp(currentValue, previousValue);

  const selectTab = (index: number, focus = true) => {
    const next = METRICS[(index + METRICS.length) % METRICS.length]!;
    onMetric(next.id);
    if (focus) tabRefs.current[(index + METRICS.length) % METRICS.length]?.focus();
  };

  return (
    <div className="flex flex-col gap-4 px-3.5 pb-4 pt-3 @min-[640px]:gap-5 @min-[640px]:px-5 @min-[640px]:pb-5 @min-[640px]:pt-4">
      <div className="relative flex items-start justify-between gap-3">
        <div role="tablist" aria-label={labels.metricTabs} className="relative flex w-full gap-0.5 @min-[640px]:w-auto">
          {METRICS.map((m, i) => {
            const selected = m.id === metricId;
            const last = SERIES[m.id]["30D"].current.at(-1) ?? 0;
            return (
              <button
                key={m.id}
                ref={(el) => {
                  tabRefs.current[i] = el;
                }}
                type="button"
                role="tab"
                id={`metric-explorer-tab-${m.id}`}
                aria-selected={selected}
                aria-controls="metric-explorer-panel"
                tabIndex={selected ? 0 : -1}
                onClick={() => onMetric(m.id)}
                onKeyDown={(e) => {
                  const rtl = document.dir === "rtl";
                  if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
                    e.preventDefault();
                    selectTab(i + ((e.key === "ArrowRight") !== rtl ? 1 : -1));
                  } else if (e.key === "Home") {
                    e.preventDefault();
                    selectTab(0);
                  } else if (e.key === "End") {
                    e.preventDefault();
                    selectTab(METRICS.length - 1);
                  }
                }}
                className={`relative flex h-[33.4px] flex-[1_1_auto] items-center justify-center gap-2 @min-[640px]:flex-none @min-[640px]:justify-start rounded-[14px] px-2 text-[12px] font-medium leading-[17.4px] tracking-[-0.065px] transition-colors duration-140 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-(--me-accent) @min-[640px]:h-8 @min-[640px]:px-3 @min-[640px]:text-[13px] @min-[640px]:leading-[18.85px] ${
                  selected ? "text-(--me-accent-strong)" : "text-(--me-muted) hover:text-foreground"
                }`}
              >
                {selected && (
                  <motion.span
                    layoutId="metric-explorer-tab-highlight"
                    aria-hidden="true"
                    className="absolute inset-0 rounded-[14px] bg-(--me-highlight)"
                    transition={pickTransition(reduced, motionTokens.spring.responsive)}
                  />
                )}
                <span className="relative">{m.tabLabel}</span>
                <span
                  className={`relative hidden font-normal tabular-nums @min-[640px]:inline ${
                    selected ? "text-(--me-label)" : "text-(--me-muted)"
                  }`}
                  dir="ltr"
                >
                  {m.format(last)}
                </span>
              </button>
            );
          })}
        </div>
        <button
          type="button"
          aria-label={labels.closeChart}
          aria-keyshortcuts="Escape"
          onClick={onClose}
          className="absolute -top-[3.4px] -end-1.5 flex size-8 shrink-0 items-center justify-center rounded-[13px] text-(--me-label) transition-colors duration-140 hover:bg-surface-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-(--me-accent) @min-[640px]:static"
        >
          <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round">
            <path d="M18.9991 19L5 5.00098" />
            <path d="M19 5L5.00092 18.999" />
          </svg>
        </button>
      </div>

      <div
        role="tabpanel"
        id="metric-explorer-panel"
        aria-labelledby={`metric-explorer-tab-${metricId}`}
        className="flex flex-col"
      >
        <div className="mb-4 flex flex-col gap-4 @min-[640px]:mb-5 @min-[640px]:flex-row @min-[640px]:items-start @min-[640px]:justify-between">
          <div className="flex flex-col gap-1">
            <SwapText
              textKey={metric.id}
              className="font-[family-name:var(--font-display)] text-[13px] leading-[14.3px] tracking-[-0.39px] text-(--me-label)"
            >
              {metric.label}
            </SwapText>
            <div className="rtl:[text-align:end] text-[18px] font-medium leading-[21.6px] tracking-[-0.1px] tabular-nums @min-[640px]:text-[20px] @min-[640px]:leading-6" dir="ltr">
              <SwapText textKey={`${metric.id}-${active}`}>{metric.format(currentValue)}</SwapText>
            </div>
            <div className="flex h-[21.3px] items-center gap-2 text-[13px] leading-[18.85px] tracking-[-0.065px]">
              <ChangeText up={up}>
                <RollingText text={formatChange(metric, currentValue, previousValue)} />
              </ChangeText>
              <span className="text-(--me-muted)">
                {scrub !== null
                  ? `${dateAt(range, active).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" })} vs ${dateAt(range, active - range.days).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" })}`
                  : range.vsLabel}
              </span>
            </div>
          </div>
          <Segmented ranges={RANGES} value={rangeId} onChange={onRange} label={labels.chartRange} />
        </div>

        <div className="mb-3 flex flex-col gap-2">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px] leading-[17.4px] tracking-[-0.065px] text-(--me-label)">
            <span className="inline-flex items-center gap-2">
              <span aria-hidden="true" className="h-0.5 w-4 rounded-full bg-(--me-accent)" />
              {labels.thisPeriod}
            </span>
            <span className="inline-flex items-center gap-2">
              <span
                aria-hidden="true"
                className="h-px w-4 bg-[repeating-linear-gradient(90deg,var(--me-muted)_0_2px,transparent_2px_6px)]"
              />
              {labels.previousPeriod}
            </span>
            <span className="ms-auto text-(--me-muted)" dir="ltr">
              <SwapText textKey={range.id}>{range.windowLabel}</SwapText>
            </span>
          </div>
          <Chart
            metric={metric}
            range={range}
            current={series.current}
            previous={series.previous}
            scrub={scrub}
            onScrub={onScrub}
          />
        </div>

        <p className="text-[12px] leading-[17.4px] tracking-[-0.065px] text-(--me-muted)">
          <SwapText textKey={metric.id}>{metric.definition}</SwapText>
        </p>
      </div>
    </div>
  );
}
