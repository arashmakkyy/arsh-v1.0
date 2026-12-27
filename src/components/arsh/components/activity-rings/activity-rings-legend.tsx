"use client";

import { Check } from "lucide-react";
import { motion, useTransform } from "motion/react";
import type { CSSProperties, FocusEvent, PointerEvent } from "react";
import styles from "./activity-rings.classes";
import { decimalsFor, formatAmount, formatCount, goalPercent, goalRatio, safeAmount } from "./format";
import { DEFAULT_LABELS } from "./labels";
import { motionTokens, pickTransition } from "./motion";
import { useAnimatedNumber } from "./use-animated-number";
import type { ActivityRingsMetric } from "./types";

interface LegendRowProps {
  metric: ActivityRingsMetric;
  value: number;
  color: string;
  pressed: boolean;
  dim: boolean;
  live: boolean;
  reduced: boolean;
  onHover: (metricId: string | null) => void;
  onFocusPreview: (metricId: string | null) => void;
  onToggle: (metricId: string) => void;
}

/** A goal row: color swatch, label and counting amount, and counting percent with a check when closed. */
function LegendRow({ metric, value, color, pressed, dim, live, reduced, onHover, onFocusPreview, onToggle }: LegendRowProps) {
  const amount = safeAmount(value);
  const percent = goalPercent(amount, metric.goal);
  const closed = goalRatio(amount, metric.goal) >= 1;
  const countTransition = pickTransition(reduced, motionTokens.activity.count, motionTokens.reduced.instant);
  const count = useAnimatedNumber(amount, live, reduced, countTransition);
  const ratio = useAnimatedNumber(percent, live, reduced, countTransition);
  const decimals = decimalsFor(amount);
  const valueText = useTransform(count, current => formatCount(current, decimals));
  const percentText = useTransform(ratio, current => `${Math.round(Math.max(0, current))}%`);
  const spoken = DEFAULT_LABELS.goal(metric.label, formatAmount(amount), formatAmount(metric.goal), metric.unit, percent);
  const goalText = ` / ${formatAmount(metric.goal)}${metric.unit ? ` ${metric.unit}` : ""}`;

  const handlePointerEnter = (event: PointerEvent<HTMLButtonElement>) => {
    if (event.pointerType === "mouse") onHover(metric.id);
  };
  const handlePointerLeave = (event: PointerEvent<HTMLButtonElement>) => {
    if (event.pointerType === "mouse") onHover(null);
  };
  const handleFocus = (event: FocusEvent<HTMLButtonElement>) => {
    if (event.currentTarget.matches(":focus-visible")) onFocusPreview(metric.id);
  };
  const handleBlur = () => onFocusPreview(null);

  return (
    <button
      type="button"
      className={styles.legendRow}
      style={{ "--ring-color": color } as CSSProperties}
      aria-pressed={pressed}
      aria-label={spoken}
      data-dimmed={dim ? "" : undefined}
      onClick={() => onToggle(metric.id)}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      onFocus={handleFocus}
      onBlur={handleBlur}
    >
      <span className={styles.swatch} aria-hidden="true" />
      <span className={styles.legendText} aria-hidden="true">
        <span className={styles.legendLabel}>{metric.label}</span>
        <span className={styles.legendValue}>
          <motion.span>{valueText}</motion.span>
          {goalText}
        </span>
      </span>
      <span className={styles.legendPercent} aria-hidden="true">
        <span className={styles.met} data-on={closed ? "" : undefined}>
          <Check size={14} strokeWidth={1.6} aria-hidden="true" />
        </span>
        <motion.span>{percentText}</motion.span>
      </span>
    </button>
  );
}

export interface ActivityRingsLegendProps {
  metrics: ActivityRingsMetric[];
  colors: string[];
  values: Record<string, number>;
  activeId: string | null;
  focusedId: string | null;
  live: boolean;
  reduced: boolean;
  onHover: (metricId: string | null) => void;
  onFocusPreview: (metricId: string | null) => void;
  onToggle: (metricId: string) => void;
}

/** Goal rows. Selecting one isolates that ring and dims the rest; selecting it again clears the isolation. */
export function ActivityRingsLegend({ metrics, colors, values, activeId, focusedId, live, reduced, onHover, onFocusPreview, onToggle }: ActivityRingsLegendProps) {
  return (
    <div className={styles.legend}>
      {metrics.map((metric, index) => (
        <LegendRow
          key={metric.id}
          metric={metric}
          value={values[metric.id] ?? 0}
          color={colors[index] ?? "var(--ring-1)"}
          pressed={focusedId === metric.id}
          dim={activeId !== null && activeId !== metric.id}
          live={live}
          reduced={reduced}
          onHover={onHover}
          onFocusPreview={onFocusPreview}
          onToggle={onToggle}
        />
      ))}
    </div>
  );
}
