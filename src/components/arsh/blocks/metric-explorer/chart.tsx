import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  PLOT,
  dateAt,
  formatDate,
  linePath,
  xAt,
  xTickLabel,
  xTicks,
  yAt,
} from "./geometry";
import { motionTokens, pickTransition } from "./motion";
import type { MetricDef, RangeDef } from "./types";

interface ChartProps {
  metric: MetricDef;
  range: RangeDef;
  current: number[];
  previous: number[];
  scrub: number | null;
  onScrub: (index: number | null) => void;
}

export function Chart({ metric, range, current, previous, scrub, onScrub }: ChartProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(610);
  const reduced = useReducedMotion();

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      if (entry) setWidth(entry.contentRect.width);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const domain = metric.domains[range.id];
  const ticks = Array.from({ length: 5 }, (_, i) => domain[0] + ((domain[1] - domain[0]) / 4) * i);
  const count = current.length;
  const active = scrub ?? count - 1;
  const activeX = xAt(width, count, active);
  const thin = width < 480;
  const labelTicks = xTicks(range.id, count).filter((_, i) => !thin || i % 2 === 0 || i === xTicks(range.id, count).length - 1);
  const morph = pickTransition(reduced, { duration: 0.5, ease: motionTokens.ease.enter });

  const indexFromClientX = (clientX: number) => {
    const rect = wrapRef.current?.getBoundingClientRect();
    if (!rect) return count - 1;
    const plotW = width - PLOT.left - PLOT.rightPad;
    const ratio = (clientX - rect.left - PLOT.left) / plotW;
    return Math.min(count - 1, Math.max(0, Math.round(ratio * (count - 2)) + 1));
  };

  return (
    <div ref={wrapRef} className="relative h-[180px] w-full" dir="ltr">
      <svg
        viewBox={`0 0 ${width} ${PLOT.height}`}
        className="block h-[180px] w-full overflow-visible"
        role="img"
        aria-label={`Line chart of ${metric.label} over the ${range.lastLabel}, from ${metric.format(current[1] ?? 0)} on ${formatDate(dateAt(range, 1), true)} to ${metric.format(current[count - 1] ?? 0)} today. A dashed line shows the previous period.`}
      >
        {ticks.map((tick, i) => (
          <line
            key={tick}
            x1={PLOT.left}
            x2={width - PLOT.rightPad}
            y1={yAt(domain, tick)}
            y2={yAt(domain, tick)}
            className={i === 0 ? "stroke-(--me-baseline)" : "stroke-(--me-grid)"}
            strokeWidth={1}
          />
        ))}
        <motion.path
          initial={false}
          animate={{ d: linePath(width, domain, previous) }}
          transition={morph}
          fill="none"
          className="stroke-(--me-muted)"
          strokeWidth={1.25}
          strokeDasharray="2 4"
          strokeLinecap="round"
        />
        <motion.path
          initial={false}
          animate={{ d: linePath(width, domain, current) }}
          transition={morph}
          fill="none"
          className="stroke-(--me-accent)"
          strokeWidth={2}
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        {labelTicks.map((index) => {
          const cx = xAt(width, count, index);
          const leftFade = Math.min(1, Math.max(0, (cx - PLOT.left) / 24));
          const overflow = cx + 19 - width;
          const rightFade = overflow <= 0 ? 1 : Math.max(0.2, 1 - overflow / 9);
          return (
          <text
            key={index}
            x={cx}
            y={172}
            textAnchor="middle"
            opacity={Math.min(leftFade, rightFade)}
            className="fill-(--me-muted) text-[12px]"
          >
            {xTickLabel(range, index)}
          </text>
          );
        })}
        {scrub !== null && (
          <>
            <line
              x1={activeX}
              x2={activeX}
              y1={PLOT.top}
              y2={PLOT.bottom}
              className="stroke-(--me-cross)"
              strokeWidth={1}
            />
            <circle
              cx={activeX}
              cy={yAt(domain, previous[active] ?? 0)}
              r={3}
              className="fill-surface stroke-(--me-muted)"
              strokeWidth={1.5}
            />
            <circle
              cx={activeX}
              cy={yAt(domain, current[active] ?? 0)}
              r={4}
              className="fill-(--me-accent) stroke-surface"
              strokeWidth={2}
            />
          </>
        )}
        {scrub === null && (
          <circle
            cx={xAt(width, count, count - 1)}
            cy={yAt(domain, current[count - 1] ?? 0)}
            r={3.5}
            className="fill-(--me-accent) stroke-surface"
            strokeWidth={2}
          />
        )}
      </svg>

      <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 start-0 w-10">
        {ticks.map((tick) => (
          <span
            key={tick}
            className="absolute w-[46px] text-end text-[12px] leading-[12px] text-(--me-muted) tabular-nums"
            style={{ top: yAt(domain, tick) - 6, left: -6 }}
          >
            {metric.formatTick(tick)}
          </span>
        ))}
      </div>

      {scrub !== null && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-[157px] -translate-x-1/2 whitespace-nowrap rounded-full bg-surface px-2 py-px text-[12px] leading-[17.4px] tracking-[-0.065px] text-foreground shadow-[0_0_0_1px_var(--me-edge),0_2px_8px_color-mix(in_oklab,var(--foreground)_10%,transparent)]"
          style={{ left: Math.min(Math.max(activeX, 52), width - 52) }}
        >
          {formatDate(dateAt(range, active), true)}
        </span>
      )}

      <div
        role="slider"
        tabIndex={0}
        aria-label={`Scrub ${metric.label}`}
        aria-valuemin={0}
        aria-valuemax={count - 1}
        aria-valuenow={active}
        aria-valuetext={`${formatDate(dateAt(range, active), true)}: ${metric.format(current[active] ?? 0)}. ${formatDate(dateAt(range, active - range.days), true)}: ${metric.format(previous[active] ?? 0)}`}
        className="absolute top-0 h-[152px] cursor-crosshair touch-pan-y focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--me-accent)"
        style={{ left: PLOT.left, right: PLOT.rightPad }}
        onPointerMove={(e) => onScrub(indexFromClientX(e.clientX))}
        onPointerDown={(e) => onScrub(indexFromClientX(e.clientX))}
        onPointerLeave={() => onScrub(null)}
        onKeyDown={(e) => {
          const rtl = document.dir === "rtl";
          if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
            e.preventDefault();
            const step = (e.key === "ArrowRight") !== rtl ? 1 : -1;
            onScrub(Math.min(count - 1, Math.max(0, active + step)));
          } else if (e.key === "Home") {
            e.preventDefault();
            onScrub(0);
          } else if (e.key === "End") {
            e.preventDefault();
            onScrub(count - 1);
          } else if (e.key === "Escape") {
            e.preventDefault();
            e.stopPropagation();
            onScrub(null);
          }
        }}
      />
    </div>
  );
}
