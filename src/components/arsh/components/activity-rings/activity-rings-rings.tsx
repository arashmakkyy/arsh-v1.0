"use client";

import { useId, type CSSProperties } from "react";
import { motion, useTransform } from "motion/react";
import { motionTokens, pickTransition } from "./motion";
import styles from "./activity-rings.classes";
import { averagePercent, decimalsFor, formatCount, goalRatio, safeAmount } from "./format";
import { CENTER, VIEW, dialGeometry, type RingGeometry } from "./geometry";
import { DEFAULT_LABELS } from "./labels";
import { useAnimatedNumber } from "./use-animated-number";
import type { ActivityRingsMetric } from "./types";

const ROTATE = `rotate(-90 ${CENTER} ${CENTER})`;

interface TickLine {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

function tickLines(ring: RingGeometry): TickLine[] {
  const lines: TickLine[] = [];
  const round = (n: number) => Math.round(n * 1000) / 1000;
  for (let index = 0; index < ring.tickCount; index += 1) {
    const angle = (index / ring.tickCount) * Math.PI * 2;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    lines.push({
      x1: round(CENTER + ring.tickInner * cos),
      y1: round(CENTER + ring.tickInner * sin),
      x2: round(CENTER + ring.tickOuter * cos),
      y2: round(CENTER + ring.tickOuter * sin),
    });
  }
  return lines;
}

interface RingProps {
  metric: ActivityRingsMetric;
  value: number;
  color: string;
  ring: RingGeometry;
  maskId: string;
  dim: boolean;
  live: boolean;
  reduced: boolean;
}

/** One metric: a tick track, a masked copy that lights up as the arc sweeps past, and a second lap. */
function Ring({ metric, value, color, ring, maskId, dim, live, reduced }: RingProps) {
  const sweep = useAnimatedNumber(
    goalRatio(value, metric.goal),
    live,
    reduced,
    pickTransition(reduced, motionTokens.activity.sweep, motionTokens.reduced.instant),
  );
  const fillDash = useTransform(sweep, current => `${Math.min(1, Math.max(0, current))} 1`);
  const lapDash = useTransform(sweep, current => `${Math.min(1, Math.max(0, current - 1))} 1`);
  const lapOpacity = useTransform(sweep, current => (current > 1 ? 1 : 0));
  const lines = tickLines(ring);
  return (
    <g className={styles.ring} data-dimmed={dim ? "" : undefined} style={{ "--ring-color": color } as CSSProperties}>
      <mask id={maskId} maskUnits="userSpaceOnUse" x={0} y={0} width={VIEW} height={VIEW}>
        <g transform={ROTATE}>
          <motion.circle
            cx={CENTER}
            cy={CENTER}
            r={ring.tickRadius}
            fill="none"
            stroke="white"
            strokeWidth={ring.maskWidth}
            pathLength={1}
            style={{ strokeDasharray: fillDash }}
          />
        </g>
      </mask>
      <g className={styles.ticksBase}>
        {lines.map((line, index) => (
          <line key={index} x1={line.x1} y1={line.y1} x2={line.x2} y2={line.y2} />
        ))}
      </g>
      <g className={styles.ticksFill} mask={`url(#${maskId})`}>
        {lines.map((line, index) => (
          <line key={index} x1={line.x1} y1={line.y1} x2={line.x2} y2={line.y2} />
        ))}
      </g>
      <g transform={ROTATE}>
        <motion.circle
          className={styles.lap}
          cx={CENTER}
          cy={CENTER}
          r={ring.lapRadius}
          pathLength={1}
          style={{ strokeDasharray: lapDash, opacity: lapOpacity }}
        />
      </g>
    </g>
  );
}

interface MarkerArmProps {
  metric: ActivityRingsMetric;
  value: number;
  ring: RingGeometry;
  dim: boolean;
  live: boolean;
  reduced: boolean;
}

/** Rotating needle that sits at the end of each ring's tick sweep. */
function MarkerArm({ metric, value, ring, dim, live, reduced }: MarkerArmProps) {
  const sweep = useAnimatedNumber(
    goalRatio(value, metric.goal),
    live,
    reduced,
    pickTransition(reduced, motionTokens.activity.sweep, motionTokens.reduced.instant),
  );
  const rotate = useTransform(sweep, current => current * 360);
  const opacity = useTransform(sweep, current => (current > 0 ? 1 : 0));
  return (
    <motion.div
      className={styles.markerArm}
      data-dimmed={dim ? "" : undefined}
      style={{ rotate, opacity }}
      aria-hidden="true"
    >
      <span
        className={styles.marker}
        style={{ marginTop: `${ring.markerTop * 100}%`, height: `${ring.markerHeight * 100}%` }}
      />
    </motion.div>
  );
}

interface CenterReadoutProps {
  value: number;
  unit?: string;
  label: string;
  decimals: 0 | 1;
  active: boolean;
  live: boolean;
  reduced: boolean;
}

/** One stacked center readout; the active one fades in while the rest wait at zero opacity. */
function CenterReadout({ value, unit, label, decimals, active, live, reduced }: CenterReadoutProps) {
  const count = useAnimatedNumber(
    value,
    live,
    reduced,
    pickTransition(reduced, motionTokens.activity.count, motionTokens.reduced.instant),
  );
  const text = useTransform(count, current => formatCount(current, decimals));
  return (
    <div className={styles.centerInner} data-active={active ? "" : undefined}>
      <span className={styles.centerValue}>
        <motion.span>{text}</motion.span>
        {unit ? <span className={styles.centerUnit}>{unit}</span> : null}
      </span>
      <span className={styles.centerLabel}>{label}</span>
    </div>
  );
}

export interface ActivityRingsDialProps {
  metrics: ActivityRingsMetric[];
  colors: string[];
  values: Record<string, number>;
  activeId: string | null;
  summary: string;
  live: boolean;
  reduced: boolean;
}

/** Concentric tick rings in a fixed 220 unit viewBox, exposed to assistive tech as one labelled image. */
export function ActivityRingsDial({ metrics, colors, values, activeId, summary, live, reduced }: ActivityRingsDialProps) {
  const instance = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const geometry = dialGeometry(metrics.length);
  const percent = averagePercent(metrics, values);
  return (
    <div className={styles.dial}>
      <svg className={styles.rings} viewBox={`0 0 ${VIEW} ${VIEW}`} role="img" aria-label={summary}>
        {metrics.map((metric, index) => {
          const ring = geometry.rings[index];
          if (!ring) return null;
          return (
            <Ring
              key={metric.id}
              metric={metric}
              value={values[metric.id] ?? 0}
              color={colors[index] ?? "var(--ring-1)"}
              ring={ring}
              maskId={`arsh-activity-ring-${instance}-${index}`}
              dim={activeId !== null && activeId !== metric.id}
              live={live}
              reduced={reduced}
            />
          );
        })}
      </svg>
      {metrics.map((metric, index) => {
        const ring = geometry.rings[index];
        if (!ring) return null;
        return (
          <MarkerArm
            key={metric.id}
            metric={metric}
            value={values[metric.id] ?? 0}
            ring={ring}
            dim={activeId !== null && activeId !== metric.id}
            live={live}
            reduced={reduced}
          />
        );
      })}
      <div className={styles.center} aria-hidden="true">
        <CenterReadout
          value={percent}
          unit="%"
          label={DEFAULT_LABELS.ofGoals}
          decimals={0}
          active={activeId === null}
          live={live}
          reduced={reduced}
        />
        {metrics.map(metric => {
          const amount = safeAmount(values[metric.id]);
          const caption = metric.unit ? `${metric.unit} ${metric.label.toLowerCase()}` : metric.label.toLowerCase();
          return (
            <CenterReadout
              key={metric.id}
              value={amount}
              label={caption}
              decimals={decimalsFor(amount)}
              active={activeId === metric.id}
              live={live}
              reduced={reduced}
            />
          );
        })}
      </div>
    </div>
  );
}
