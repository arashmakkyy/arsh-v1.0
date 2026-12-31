import { motion, useReducedMotion } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { cn } from "./cn";
import { dayLabel, fill, money, type SpendStats } from "./data";
import { motionTokens, pickTransition } from "./motion";
import { MUTED } from "./styles";
import type { BillingPeriod, SpendAlert, UsageBillingLabels } from "./types";

const HEIGHT = 188;
const AXIS_Y = 166;
const PLOT_H = 154;
const GUTTER = 56;

export function SpendChart({
  daily,
  period,
  budget,
  alerts,
  currency,
  labels,
  stats,
}: {
  daily: number[];
  period: BillingPeriod;
  budget: number;
  alerts: SpendAlert[];
  currency: string;
  labels: UsageBillingLabels;
  stats: SpendStats;
}) {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(417);
  const [cursor, setCursor] = useState<number | null>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new ResizeObserver(() => {
      if (node.clientWidth) setWidth(node.clientWidth);
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const plotW = Math.max(80, width - GUTTER);
  const ymax = Math.max(
    500,
    Math.ceil((Math.max(budget, stats.projected) * 1.25) / 500) * 500,
  );
  const x = (day: number) => (day / Math.max(1, period.days - 1)) * plotW;
  const y = (value: number) => AXIS_Y - (value / ymax) * PLOT_H;

  const { line, area, projection } = useMemo(() => {
    const pts = stats.cumulative.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`);
    const last = stats.cumulative.length - 1;
    const avg =
      daily.length > 0
        ? daily.slice(-7).reduce((a, b) => a + b, 0) / Math.min(7, daily.length)
        : 0;
    const projPts: string[] = [];
    for (let d = last; d < period.days; d += 1) {
      projPts.push(
        `${x(d).toFixed(1)},${y(stats.spent + avg * (d - last)).toFixed(1)}`,
      );
    }
    return {
      line: pts.length ? `M${pts.join("L")}` : "",
      area: pts.length
        ? `M${pts.join("L")}L${x(last).toFixed(1)},${AXIS_Y}L0,${AXIS_Y}Z`
        : "",
      projection: projPts.length > 1 ? `M${projPts.join("L")}` : "",
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stats, daily, period.days, plotW, ymax]);

  const ticks = (width < 400 ? [0, 14, period.days - 1] : [0, 7, 14, 21, period.days - 1]).filter(
    (d, i, arr) => d < period.days && arr.indexOf(d) === i,
  );

  const pick = (clientX: number) => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    const rtl = getComputedStyle(ref.current as Element).direction === "rtl";
    const px = rtl ? rect.right - clientX : clientX - rect.left;
    const day = Math.round((px / plotW) * (period.days - 1));
    setCursor(Math.max(0, Math.min(daily.length - 1, day)));
  };

  const cursorX = cursor !== null ? x(cursor) : 0;
  const tipLeft = Math.max(0, Math.min(width - 120, cursorX - 60));

  return (
    <div
      ref={ref}
      className="relative -mx-[2px] mt-2 h-[188px] outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      dir="ltr"
      tabIndex={0}
      role="img"
      aria-label={fill(labels.chartSummary, {
        spent: money(currency, stats.spent),
        projected: money(currency, stats.projected),
        budget: money(currency, budget),
      })}
      onPointerMove={(e) => pick(e.clientX)}
      onPointerLeave={() => setCursor(null)}
      onKeyDown={(e) => {
        if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
        e.preventDefault();
        const delta = e.key === "ArrowRight" ? 1 : -1;
        setCursor((c) =>
          Math.max(0, Math.min(daily.length - 1, (c ?? daily.length - 1) + delta)),
        );
      }}
      onBlur={() => setCursor(null)}
    >
      <svg width={width} height={HEIGHT} className="block overflow-visible" aria-hidden>
        {[1, 2, 3].map((k) => (
          <line key={k} x1={0} x2={plotW} y1={AXIS_Y - (PLOT_H / 4) * k}
            y2={AXIS_Y - (PLOT_H / 4) * k} style={{ stroke: "var(--border-subtle)" }} />
        ))}
        <line x1={0} x2={plotW} y1={AXIS_Y} y2={AXIS_Y} style={{ stroke: "var(--border)" }} />
        <motion.line
          x1={0}
          x2={plotW}
          y1={y(budget)}
          animate={{ y1: y(budget), y2: y(budget) }}
          transition={pickTransition(reduced, motionTokens.spring.smooth)}
          strokeDasharray="1 3"
          strokeLinecap="round"
          style={{ stroke: "color-mix(in oklab, var(--foreground) 18%, var(--surface))" }}
        />
        <text x={plotW + 8} y={y(budget) + 4} fontSize={12} style={{ fill: "var(--text-muted)" }}>
          {money(currency, budget, 0)}
        </text>
        {alerts.map((alert) => (
          <motion.g
            key={alert.id}
            initial={false}
            animate={{ y: y(alert.amount) }}
            transition={pickTransition(reduced, motionTokens.spring.smooth)}
          >
            <line x1={0} x2={plotW} y1={0} y2={0} strokeDasharray="3 4"
              style={{ stroke: "var(--warning)" }} />
            <text x={plotW + 8} y={4} fontSize={12} style={{ fill: "var(--warning)" }}>
              {money(currency, alert.amount, 0)}
            </text>
          </motion.g>
        ))}
        <motion.path
          d={area}
          initial={reduced ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: reduced ? 0 : 0.6, delay: reduced ? 0 : 0.25 }}
          style={{ fill: "color-mix(in oklab, var(--accent) 10%, transparent)" }}
        />
        <motion.path
          d={line}
          fill="none"
          strokeWidth={1.75}
          strokeLinejoin="round"
          strokeLinecap="round"
          initial={reduced ? false : { pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: reduced ? 0 : 0.9, ease: motionTokens.ease.enter }}
          style={{ stroke: "var(--accent)" }}
        />
        <motion.path
          d={projection}
          fill="none"
          strokeWidth={1.5}
          strokeDasharray="3 4"
          strokeLinecap="round"
          initial={reduced ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: reduced ? 0 : 0.4, delay: reduced ? 0 : 0.7 }}
          style={{ stroke: "var(--text-muted)" }}
        />
        {cursor !== null ? (
          <g>
            <line
              x1={cursorX}
              x2={cursorX}
              y1={AXIS_Y - PLOT_H}
              y2={AXIS_Y}
              style={{ stroke: "color-mix(in oklab, var(--foreground) 18%, var(--surface))" }}
            />
            <circle
              cx={cursorX}
              cy={y(stats.cumulative[cursor] ?? 0)}
              r={3.5}
              strokeWidth={1.75}
              style={{ fill: "var(--surface)", stroke: "var(--accent)" }}
            />
          </g>
        ) : null}
        <circle
          cx={x(daily.length - 1)}
          cy={y(stats.spent)}
          r={3.5}
          strokeWidth={2}
          style={{ fill: "var(--accent)", stroke: "var(--surface)" }}
        />
        {ticks.map((day) => (
          <text
            key={day}
            x={x(day)}
            y={182}
            fontSize={12}
            textAnchor={day === 0 ? "start" : day === period.days - 1 ? "end" : "middle"}
            style={{ fill: "var(--text-muted)" }}
          >
            {dayLabel(period, day)}
          </text>
        ))}
      </svg>
      {cursor !== null ? (
        <div
          className="pointer-events-none absolute top-[2px] grid w-[120px] gap-px rounded-[10px] border border-border bg-surface px-2.5 py-[7px] shadow-[0_8px_24px_-8px_oklch(0%_0_0/0.1),0_1px_3px_oklch(0%_0_0/0.035)]"
          style={{ left: tipLeft }}
        >
          <span className={cn("text-xs leading-[17.4px]", MUTED)}>
            {dayLabel(period, cursor)}
          </span>
          <strong className="text-[13px] leading-[18.85px] font-medium">
            {money(currency, stats.cumulative[cursor] ?? 0)}
          </strong>
          <small className={cn("text-xs leading-[17.4px]", MUTED)}>
            {money(currency, daily[cursor] ?? 0)} {labels.thatDay}
          </small>
        </div>
      ) : null}
    </div>
  );
}
