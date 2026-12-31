import { useMemo, useState } from "react";
import { LayoutGroup, motion, useReducedMotion } from "motion/react";
import { SERIES } from "./data";
import { METRICS, changeIsUp, formatChange } from "./geometry";
import { motionTokens, pickTransition } from "./motion";
import { Panel } from "./panel";
import { ChangeText, Sparkline } from "./parts";
import { DEFAULT_LABELS, type MetricExplorerProps, type MetricId, type RangeId } from "./types";

export function MetricExplorer({ labels: labelOverrides, className = "" }: MetricExplorerProps) {
  const labels = useMemo(() => ({ ...DEFAULT_LABELS, ...labelOverrides }), [labelOverrides]);
  const [openId, setOpenId] = useState<MetricId | null>(null);
  const [rangeId, setRangeId] = useState<RangeId>("30D");
  const [scrub, setScrub] = useState<number | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const reduced = useReducedMotion();

  const open = (id: MetricId) => {
    setOpenId(id);
    setScrub(null);
    const metric = METRICS.find((m) => m.id === id)!;
    const series = SERIES[id][rangeId];
    const current = series.current.at(-1) ?? 0;
    const previous = series.previous.at(-1) ?? 0;
    setAnnouncement(
      `${metric.label}, ${rangeId === "12M" ? "last 12 months" : `last ${rangeId === "30D" ? "30" : "90"} days`}: ${metric.format(current)}, ${changeIsUp(current, previous) ? "up" : "down"} ${formatChange(metric, current, previous).replace(/^[+−]/, "")} from ${rangeId === "12M" ? "12 months" : `${rangeId === "30D" ? "30" : "90"} days`} ago`,
    );
  };

  const close = () => {
    setOpenId(null);
    setScrub(null);
    setAnnouncement(labels.closedAnnouncement);
  };

  return (
    <section
      aria-label={labels.title}
      onKeyDown={(e) => {
        if (e.key === "Escape" && openId) {
          if (scrub !== null) setScrub(null);
          else close();
        }
      }}
      className={`@container text-[13px] leading-[18.85px] tracking-[-0.065px] text-foreground [--me-accent:var(--accent)] [--me-accent-strong:var(--accent)] [--me-label:color-mix(in_oklab,var(--foreground)_66%,var(--surface))] [--me-muted:color-mix(in_oklab,var(--foreground)_56.5%,var(--surface))] [--me-good:oklch(from_var(--success)_l_calc(c_+_0.045)_calc(h_-_12))] [--me-bad:oklch(from_var(--danger)_l_calc(c_+_0.03)_calc(h_+_15))] [--me-edge:var(--border)] [--me-grid:var(--border)] [--me-baseline:color-mix(in_oklab,var(--foreground)_18%,var(--surface))] [--me-cross:color-mix(in_oklab,var(--foreground)_22%,var(--surface))] [--me-track:var(--surface-muted)] [--me-highlight:color-mix(in_oklab,var(--accent)_8%,var(--surface))] dark:[--me-accent:oklch(from_var(--accent)_calc(min(l_+_0.05,0.82))_c_h)] dark:[--me-accent-strong:oklch(from_var(--accent)_calc(min(l_+_0.17,0.9))_calc(c_-_0.01)_h)] dark:[--me-label:color-mix(in_oklab,var(--foreground)_74%,var(--surface))] dark:[--me-muted:color-mix(in_oklab,var(--foreground)_61%,var(--surface))] dark:[--me-highlight:color-mix(in_oklab,var(--accent)_22%,var(--surface))] ${className}`}
    >
      <header className="mb-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 className="text-[15px] font-medium leading-[16.5px] tracking-[-0.075px]">{labels.title}</h2>
        <p className="text-[12px] leading-[17.4px] text-(--me-muted)" dir="auto">
          {labels.updated}
        </p>
      </header>

      <LayoutGroup>
        {openId === null ? (
          <ul className="grid grid-cols-1 gap-2 @min-[440px]:grid-cols-2 @min-[440px]:gap-3 @min-[760px]:grid-cols-4">
            {METRICS.map((metric) => {
              const series = SERIES[metric.id]["30D"];
              const current = series.current.at(-1) ?? 0;
              const previous = series.previous.at(-1) ?? 0;
              const up = changeIsUp(current, previous);
              const change = formatChange(metric, current, previous);
              return (
                <li key={metric.id}>
                  <button
                    type="button"
                    onClick={() => open(metric.id)}
                    aria-label={`${metric.label}: ${metric.format(current)}, ${up ? "up" : "down"} ${change.replace(/^[+−]/, "")}, ${labels.days30}. Open chart.`}
                    className="group relative block w-full text-start focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-(--me-accent)"
                  >
                    <motion.span
                      layoutId={`metric-explorer-surface-${metric.id}`}
                      aria-hidden="true"
                      className="absolute inset-0 rounded-2xl bg-surface shadow-[inset_0_0_0_1px_var(--me-edge)] transition-shadow duration-140 group-hover:shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--foreground)_22%,var(--surface))]"
                      transition={pickTransition(reduced, motionTokens.spring.smooth)}
                    />
                    <span className="relative flex flex-col px-4 py-3 @min-[440px]:px-5 @min-[440px]:py-4">
                      <span className="text-(--me-label)">{metric.label}</span>
                      <span
                        className="mt-[3.9px] rtl:[text-align:end] text-[20px] font-medium leading-[25px] tracking-[-0.1px] tabular-nums"
                        dir="ltr"
                      >
                        {metric.format(current)}
                      </span>
                      <span className="mt-1 flex flex-col items-start gap-x-1.5 gap-y-0.5 @min-[440px]:flex-row @min-[440px]:items-center text-[12px] leading-[17.4px]">
                        <ChangeText up={up}>
                          <span className="tabular-nums" dir="ltr">
                            {change}
                          </span>
                        </ChangeText>
                        <span className="text-(--me-muted)">{labels.days30}</span>
                      </span>
                      <span className="mt-3 block">
                        <Sparkline values={series.current} />
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        ) : (
          <div className="relative">
            <motion.span
              layoutId={`metric-explorer-surface-${openId}`}
              aria-hidden="true"
              className="absolute inset-0 rounded-2xl bg-surface shadow-[inset_0_0_0_1px_var(--me-edge)]"
              transition={pickTransition(reduced, motionTokens.spring.smooth)}
            />
            <div className="relative">
              <Panel
                metricId={openId}
                rangeId={rangeId}
                scrub={scrub}
                labels={labels}
                onMetric={(id) => {
                  setOpenId(id);
                  setScrub(null);
                }}
                onRange={(id) => {
                  setRangeId(id);
                  setScrub(null);
                }}
                onScrub={setScrub}
                onClose={close}
              />
            </div>
          </div>
        )}
      </LayoutGroup>

      <p aria-live="polite" className="sr-only">
        {announcement}
      </p>
    </section>
  );
}
