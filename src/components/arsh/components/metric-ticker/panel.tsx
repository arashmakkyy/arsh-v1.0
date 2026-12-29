import { AnimatePresence, motion } from "motion/react";
import type { MotionValue } from "motion/react";
import { motionTokens } from "../../lib/motion-tokens";
import { formatValue, sparkGeometry, trendOf } from "./format";
import type { MetricTickerLabels, TickerMetric } from "./types";

/** Floating trend panel: caption, self-drawing sparkline, low and high. */
export function SparkPanelBody({
  metric,
  history,
  locale,
  labels,
  reduced,
}: {
  metric: TickerMetric;
  history: readonly number[];
  locale: string;
  labels: MetricTickerLabels;
  reduced: boolean;
}) {
  const spark = sparkGeometry(history);
  const trend = trendOf(history);
  const trendText =
    trend > 0 ? labels.trendingUp : trend < 0 ? labels.trendingDown : labels.holdingSteady;
  const caption = metric.caption ?? labels.lastUpdates(history.length);
  const low = Math.min(...history);
  const high = Math.max(...history);
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between gap-2 text-xs leading-[17px]">
        <span className="min-w-0 truncate text-text-muted">
          <bdi>{caption}</bdi>
        </span>
        <span className="shrink-0 text-text-secondary">{trendText}</span>
      </div>
      <svg
        viewBox="0 0 216 56"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="h-14 w-full overflow-visible"
      >
        <motion.path
          d={spark.area}
          className="fill-(--mt-accent) opacity-10"
          initial={reduced ? false : { opacity: 0 }}
          animate={{ opacity: 0.1 }}
          transition={{ duration: 0.6, delay: reduced ? 0 : 0.25 }}
        />
        <motion.path
          d={spark.line}
          fill="none"
          strokeWidth={1.75}
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
          className="stroke-(--mt-accent)"
          initial={reduced ? false : { pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.7, ease: motionTokens.ease.enter }}
        />
        <motion.circle
          cx={spark.endX}
          cy={spark.endY}
          r={3}
          strokeWidth={1.75}
          className="fill-(--surface) stroke-(--mt-accent) [transform-box:fill-box] [transform-origin:center]"
          initial={reduced ? false : { scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ ...motionTokens.spring.responsive, delay: reduced ? 0 : 0.55 }}
        />
      </svg>
      <dl className="flex items-baseline justify-between text-xs leading-[17px]">
        <div className="flex items-baseline gap-1.5">
          <dt className="font-medium text-text-muted">{labels.low}</dt>
          <dd className="tabular-nums text-foreground">
            <bdi dir="ltr">{formatValue(metric, low, locale)}</bdi>
          </dd>
        </div>
        <div className="flex items-baseline gap-1.5">
          <dt className="font-medium text-text-muted">{labels.high}</dt>
          <dd className="tabular-nums text-foreground">
            <bdi dir="ltr">{formatValue(metric, high, locale)}</bdi>
          </dd>
        </div>
      </dl>
    </div>
  );
}

/** The floating panel shell; glides between metrics, content crossfades. */
export function TrendPanel({
  panelId,
  metric,
  history,
  locale,
  labels,
  reduced,
  x,
  originX,
}: {
  panelId: string;
  metric: TickerMetric;
  history: readonly number[];
  locale: string;
  labels: MetricTickerLabels;
  reduced: boolean;
  x: MotionValue<number>;
  originX: number;
}) {
  return (
    <motion.div
      id={panelId}
      className="absolute start-0 top-full z-20 mt-2 w-[248px] max-w-full rounded-[14px] border border-border bg-surface px-3.5 py-3 shadow-(--shadow-floating)"
      style={{ x, transformOrigin: `${originX}px 0px` }}
      initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.94 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.97 }}
      transition={reduced ? { duration: 0.15 } : motionTokens.spring.gentle}
    >
      <div className="relative">
        <AnimatePresence initial={false}>
          <motion.div
            key={metric.id}
            initial={reduced ? { opacity: 0 } : { opacity: 0, filter: "blur(4px)" }}
            animate={{ opacity: 1, filter: "blur(0px)" }}
            exit={
              reduced
                ? { opacity: 0 }
                : { opacity: 0, filter: "blur(4px)", position: "absolute", inset: 0 }
            }
            transition={{ duration: 0.22, ease: motionTokens.ease.enter }}
          >
            <SparkPanelBody
              metric={metric}
              history={history}
              locale={locale}
              labels={labels}
              reduced={reduced}
            />
          </motion.div>
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
