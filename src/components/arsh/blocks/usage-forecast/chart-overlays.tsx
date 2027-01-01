import type { Dispatch, RefObject, SetStateAction } from "react";
import { motion } from "motion/react";
import type { Transition } from "motion/react";
import { AnimatedNumber } from "./counter";
import type { Metric } from "./usage-data";
import { PERIOD_DAYS, TODAY, formatAxisTick, formatBudget, formatValue, series } from "./usage-data";

export interface OverlayProps {
  metric: Metric;
  budget: number;
  onBudget: (budget: number) => void;
  width: number;
  height: number;
  baseline: number;
  plotW: number;
  x: (day: number) => number;
  y: (value: number) => number;
  cross: number | null;
  crossDay: number | null;
  inspect: number | null;
  setInspect: Dispatch<SetStateAction<number | null>>;
  dragging: boolean;
  setDragging: (dragging: boolean) => void;
  spring: Transition;
  wrapRef: RefObject<HTMLDivElement | null>;
}

const LEFT = 52;

export function ChartOverlays(props: OverlayProps) {
  const {
    metric, budget, onBudget, width, height, baseline, plotW, x, y,
    cross, crossDay, inspect, setInspect, dragging, setDragging, spring, wrapRef,
  } = props;
  const values = series(metric);
  const inspectValue = inspect === null ? null : values[inspect - 1]!;
  const snapBudget = (value: number) => {
    const snapped = Math.round(value / metric.budgetStep) * metric.budgetStep;
    const clamped = Math.min(metric.budgetMax, Math.max(metric.budgetMin, snapped));
    onBudget(Number(clamped.toFixed(2)));
  };
  const budgetFromPointer = (clientY: number, rect: DOMRect) => {
    const top = 30;
    const ratio = (baseline - (clientY - rect.top)) / (baseline - top);
    snapBudget(metric.axisMin + ratio * (metric.axisMax - metric.axisMin));
  };
  const dayFromPointer = (clientX: number, rect: DOMRect) =>
    Math.min(PERIOD_DAYS, Math.max(1, Math.round(((clientX - rect.left - LEFT) / plotW) * PERIOD_DAYS)));
  return (
    <>
      <div aria-hidden="true" className="pointer-events-none absolute top-0 start-0 w-[42px]" style={{ height }}>
        {metric.axisTicks.map((tick) => (
          <span
            key={tick}
            className="absolute end-0 text-[12px] leading-[12px] whitespace-nowrap text-(--uf-muted)"
            style={{ top: y(tick) - 6 }}
          >
            {formatAxisTick(metric, tick)}
          </span>
        ))}
      </div>

      <div
        role="slider"
        tabIndex={0}
        aria-label="Inspect a day"
        aria-valuemin={1}
        aria-valuemax={PERIOD_DAYS}
        aria-valuenow={inspect ?? TODAY}
        aria-valuetext={`Sep ${inspect ?? TODAY}: ${formatValue(metric, values[(inspect ?? TODAY) - 1]!)}${metric.unit} ${inspect !== null && inspect > TODAY ? "forecast" : "used"}, ${Math.round((values[(inspect ?? TODAY) - 1]! / budget) * 100)}% of budget`}
        className="absolute cursor-crosshair touch-pan-y outline-none focus-visible:ring-2 focus-visible:ring-(--uf-accent) focus-visible:ring-inset"
        style={{ left: LEFT, width: plotW, top: 0, height: baseline }}
        onPointerMove={(event) => {
          const rect = wrapRef.current!.getBoundingClientRect();
          setInspect(dayFromPointer(event.clientX, rect));
        }}
        onPointerLeave={() => setInspect(null)}
        onFocus={() => setInspect((day) => day ?? TODAY)}
        onBlur={() => setInspect(null)}
        onKeyDown={(event) => {
          const current = inspect ?? TODAY;
          const moves: Record<string, number> = {
            ArrowLeft: current - 1,
            ArrowDown: current - 1,
            ArrowRight: current + 1,
            ArrowUp: current + 1,
            PageDown: current - 7,
            PageUp: current + 7,
            Home: 1,
            End: PERIOD_DAYS,
          };
          if (event.key === "Escape") setInspect(null);
          else if (event.key in moves) {
            event.preventDefault();
            setInspect(Math.min(PERIOD_DAYS, Math.max(1, moves[event.key]!)));
          }
        }}
      />

      <motion.div
        role="slider"
        tabIndex={0}
        aria-label={`${metric.label} budget`}
        aria-valuemin={metric.budgetMin}
        aria-valuemax={metric.budgetMax}
        aria-valuenow={budget}
        aria-valuetext={`${formatBudget(metric, budget)}${metric.unit}`}
        className="absolute h-11 cursor-ns-resize touch-none outline-none focus-visible:ring-2 focus-visible:ring-(--uf-accent) focus-visible:ring-inset"
        style={{ left: LEFT, width: plotW }}
        initial={false}
        animate={{ top: y(budget) - 22 }}
        transition={dragging ? { duration: 0 } : spring}
        onPointerDown={(event) => {
          (event.target as HTMLElement).setPointerCapture(event.pointerId);
          setDragging(true);
          budgetFromPointer(event.clientY, wrapRef.current!.getBoundingClientRect());
        }}
        onPointerMove={(event) => {
          if (dragging) budgetFromPointer(event.clientY, wrapRef.current!.getBoundingClientRect());
        }}
        onPointerUp={() => setDragging(false)}
        onPointerCancel={() => setDragging(false)}
        onKeyDown={(event) => {
          const step = metric.budgetStep;
          const moves: Record<string, number> = {
            ArrowUp: budget + step,
            ArrowRight: budget + step,
            ArrowDown: budget - step,
            ArrowLeft: budget - step,
            PageUp: budget + step * 5,
            PageDown: budget - step * 5,
            Home: metric.budgetMin,
            End: metric.budgetMax,
          };
          if (event.key in moves) {
            event.preventDefault();
            snapBudget(moves[event.key]!);
          }
        }}
      >
        <span className="absolute top-1/2 start-2 flex h-[26px] -translate-y-1/2 items-center gap-[6px] rounded-full border border-(--uf-handle-border) bg-surface ps-[7px] pe-[10px] text-[12px] leading-[17.4px] font-medium tracking-[-0.065px] whitespace-nowrap">
          <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true" className="fill-(--uf-muted)">
            {[3.5, 7, 10.5].map((cy) =>
              [4.5, 9.5].map((cx) => <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="1.1" />),
            )}
          </svg>
          <span className="font-normal text-(--uf-label) @max-[560px]:hidden">Budget</span>
          <span>
            <AnimatedNumber value={budget} format={(v) => formatBudget(metric, v)} />
            {metric.unit}
          </span>
        </span>
      </motion.div>

      {cross !== null && crossDay !== null && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute flex h-5 -translate-x-1/2 items-center rounded-full border border-(--uf-danger-border) bg-surface px-2 text-[12px] leading-4 font-medium whitespace-nowrap text-(--uf-danger)"
          style={{ left: x(cross), top: height - 24 }}
        >
          Sep {crossDay}
        </div>
      )}

      {inspect !== null && inspectValue !== null && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute z-10 w-[176px] rounded-2xl border border-border bg-surface p-[14px] shadow-(--shadow-floating)"
          style={{
            left: Math.min(Math.max(x(inspect) - 70, LEFT + 4), width - 186),
            top: 8,
          }}
        >
          <div className="flex items-baseline justify-between">
            <span className="text-[13px] leading-[18.85px] font-medium">Sep {inspect}</span>
            <span className="text-[12px] leading-[17.4px] text-(--uf-muted)">
              {inspect > TODAY ? "Forecast" : "Actual"}
            </span>
          </div>
          <p className="mt-1 text-[15px] leading-[19.5px] font-medium">
            {formatValue(metric, inspectValue)}
            {metric.unit}
          </p>
          <p className="text-[12px] leading-[17.4px] text-(--uf-muted)">
            {inspect > TODAY
              ? `Likely ${formatValue(metric, metric.bandLo[inspect - TODAY - 1]!)}–${formatValue(metric, metric.bandHi[inspect - TODAY - 1]!)}${metric.unit}`
              : `${Math.round((inspectValue / budget) * 100)}% of budget`}
          </p>
        </div>
      )}
    </>
  );
}
