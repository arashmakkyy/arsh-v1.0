import { useEffect, useId, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { motionTokens, pickTransition } from "./motion";
import { ChartOverlays } from "./chart-overlays";import type { Metric } from "./usage-data";
import {
  PERIOD_DAYS,
  TODAY,
  crossingDay,
  reachedDay,
  series,
} from "./usage-data";

const LEFT = 52;
const RIGHT_PAD = 10;
const TOP = 30;

interface ChartProps {
  metric: Metric;
  budget: number;
  onBudget: (budget: number) => void;
  alertsOn: Record<number, boolean>;
  summary: string;
}

export function Chart({ metric, budget, onBudget, alertsOn, summary }: ChartProps) {
  const reduced = useReducedMotion();
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const wrapRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(608);
  const [inspect, setInspect] = useState<number | null>(null);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => {
      if (entry) setWidth(entry.contentRect.width);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const narrow = width < 520;
  const height = narrow ? 232 : 264;
  const baseline = height - 30;
  const plotW = width - LEFT - RIGHT_PAD;
  const x = (day: number) => LEFT + (day / PERIOD_DAYS) * plotW;
  const y = (value: number) =>
    baseline - ((value - metric.axisMin) / (metric.axisMax - metric.axisMin)) * (baseline - TOP);
  const startValue = metric.id === "api" ? 0 : metric.actual[0]!;
  const values = series(metric);
  const budgetY = y(budget);
  const cross = crossingDay(values, budget, startValue);
  const crossDay = reachedDay(values, budget);
  const spring = pickTransition(reduced, motionTokens.spring.snappy);

  const line = (points: [number, number][]) =>
    points.map(([px, py], i) => `${i === 0 ? "M" : "L"}${px.toFixed(2)},${py.toFixed(2)}`).join("");
  const actualPath = line([
    [x(0), y(startValue)],
    ...metric.actual.map((v, i): [number, number] => [x(i + 1), y(v)]),
  ]);
  const forecastPath = line([
    [x(TODAY), y(metric.actual[TODAY - 1]!)],
    ...metric.forecast.map((v, i): [number, number] => [x(TODAY + i + 1), y(v)]),
  ]);
  const bandPath =
    line([
      [x(TODAY), y(metric.actual[TODAY - 1]!)],
      ...metric.bandHi.map((v, i): [number, number] => [x(TODAY + i + 1), y(v)]),
    ]) +
    metric.bandLo
      .map((v, i): [number, number] => [x(TODAY + i + 1), y(v)])
      .reverse()
      .map(([px, py]) => `L${px.toFixed(2)},${py.toFixed(2)}`)
      .join("") +
    "Z";

  const inspectValue = inspect === null ? null : values[inspect - 1]!;
  const axisDays = narrow ? [1, 15, 29] : [1, 8, 15, 22, 29];

  return (
    <div ref={wrapRef} dir="ltr" className="relative" style={{ height }}>
      <svg
        role="img"
        aria-label={summary}
        viewBox={`0 0 ${width} ${height}`}
        width={width}
        height={height}
        className="block"
      >
        <defs>
          <clipPath id={`${uid}-over`}>
            <path d={`M0,-60H${width}V${budgetY.toFixed(2)}H0Z`} />
          </clipPath>
          <clipPath id={`${uid}-under`}>
            <path d={`M0,${budgetY.toFixed(2)}H${width}V${height + 60}H0Z`} />
          </clipPath>
        </defs>
        <g aria-hidden="true">
          <rect x={x(TODAY)} y={TOP} width={width - RIGHT_PAD - x(TODAY)} height={baseline - TOP} className="fill-foreground opacity-[0.025]" />
          {metric.axisTicks.map((tick) => (
            <line key={tick} x1={LEFT} x2={width - RIGHT_PAD} y1={y(tick) + 0.5} y2={y(tick) + 0.5} strokeWidth="1" className={tick === metric.axisMin ? "stroke-(--uf-baseline)" : "stroke-border"} />
          ))}
          {axisDays.map((day) => (
            <text key={day} x={Math.min(x(day), width - 21)} y={height - 10} textAnchor="middle" fontSize="12" className="fill-(--uf-muted)" opacity={cross !== null && Math.abs(x(day) - x(cross)) < 50 ? 0 : 1} >
              Sep {day}
            </text>
          ))}
          <line x1={x(TODAY)} x2={x(TODAY)} y1={22} y2={baseline} strokeWidth="1" className="stroke-(--uf-baseline)" />
          <text x={x(TODAY)} y={16} textAnchor="middle" fontSize="12" fontWeight="500" className="fill-(--uf-label)" >
            Today
          </text>
          {(["under", "over"] as const).map((side) => (
            <g key={side} clipPath={`url(#${uid}-${side})`}>
              <motion.path initial={false} animate={{ d: bandPath }} transition={spring} fillOpacity="0.13" className={side === "over" ? "fill-(--uf-danger)" : "fill-(--uf-accent)"} />
              <motion.path
                initial={false}
                animate={{ d: forecastPath }}
                transition={spring}
                fill="none"
                strokeWidth="1.75"
                strokeDasharray="4 4"
                className={side === "over" ? "stroke-(--uf-danger)" : "stroke-(--uf-accent)"}
              />
              <motion.path
                initial={false}
                animate={{ d: actualPath }}
                transition={spring}
                fill="none"
                strokeWidth="2"
                strokeLinejoin="round"
                strokeLinecap="round"
                className={side === "over" ? "stroke-(--uf-danger)" : "stroke-(--uf-accent)"}
              />
            </g>
          ))}
          <motion.line
            initial={false}
            animate={{ y1: budgetY + 0.5, y2: budgetY + 0.5 }}
            transition={dragging ? { duration: 0 } : spring}
            x1={LEFT}
            x2={width - RIGHT_PAD}
            strokeWidth="1"
            className="stroke-(--uf-accent)"
          />
          {[50, 80, 100].map((threshold) => {
            const target = (budget * threshold) / 100;
            const day = crossingDay(values, target, startValue);
            if (!alertsOn[threshold] || day === null || day < 0.5) return null;
            return (
              <g key={threshold}>
                <line x1={x(day)} x2={x(day)} y1={y(target) - 7} y2={y(target) + 7} strokeWidth="1.5" className="stroke-foreground" />
                <text x={x(day) - 6} y={y(target) - 6} textAnchor="end" fontSize="12" fontWeight="500" strokeWidth="3" style={{ paintOrder: "stroke" }} className="fill-(--uf-label) stroke-surface" >
                  {threshold}%
                </text>
              </g>
            );
          })}
          {cross !== null && crossDay !== null && (
            <g>
              <line x1={x(cross)} x2={x(cross)} y1={budgetY} y2={baseline} strokeWidth="1" strokeDasharray="2 3" className="stroke-(--uf-danger)" />
              <circle r="5" cx={x(cross)} cy={budgetY} strokeWidth="2" className="fill-surface stroke-(--uf-danger)" />
            </g>
          )}
          <circle r="4" cx={x(TODAY)} cy={y(metric.actual[TODAY - 1]!)} strokeWidth="2" className="fill-(--uf-accent) stroke-surface" />
          {inspect !== null && inspectValue !== null && (
            <g>
              <line x1={x(inspect)} x2={x(inspect)} y1={TOP} y2={baseline} strokeWidth="1" className="stroke-(--uf-baseline)" />
              {inspect > TODAY && (
                <line x1={x(inspect)} x2={x(inspect)} y1={y(metric.bandHi[inspect - TODAY - 1]!)} y2={y(metric.bandLo[inspect - TODAY - 1]!)} strokeWidth="3" strokeLinecap="round" className="stroke-(--uf-accent)" />
              )}
              <circle r="4" cx={x(inspect)} cy={y(inspectValue)} strokeWidth="2" className={`stroke-surface ${inspectValue >= budget ? "fill-(--uf-danger)" : "fill-(--uf-accent)"}`}
              />
            </g>
          )}
        </g>
      </svg>

      <ChartOverlays
        metric={metric}
        budget={budget}
        onBudget={onBudget}
        width={width}
        height={height}
        baseline={baseline}
        plotW={plotW}
        x={x}
        y={y}
        cross={cross}
        crossDay={crossDay}
        inspect={inspect}
        setInspect={setInspect}
        dragging={dragging}
        setDragging={setDragging}
        spring={spring}
        wrapRef={wrapRef}
      />
    </div>
  );
}
