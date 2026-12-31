import { useCallback, useEffect, useMemo, useState } from "react";
import {
  animate,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useTransform,
  type MotionValue,
} from "motion/react";
import { cn } from "./cn";
import {
  areaPath,
  ghostDomain,
  independentDomain,
  linePath,
  ticksFor,
  yFor,
  type Domain,
  type SmallMultiplesScale,
  type SmallMultiplesSeries,
} from "./data";
import { TrendLine } from "./parts";

export interface PanelProps {
  series: SmallMultiplesSeries;
  totals: number[];
  scale: SmallMultiplesScale;
  shared: Domain;
  dimmed: boolean;
  growth: number;
  flat: boolean;
  compareLabel: string;
  /** Fractional crosshair position in period units; springs in the parent. */
  crosshair: MotionValue<number>;
  crosshairActive: boolean;
  displayValue: number;
  formatValue: (value: number) => string;
  formatTick: (value: number) => string;
}

/** One trellis panel: heading, trend, line + ghost + area, ticks, crosshair. */
export function Panel({
  series,
  totals,
  scale,
  shared,
  dimmed,
  growth,
  flat,
  compareLabel,
  crosshair,
  crosshairActive,
  displayValue,
  formatValue,
  formatTick,
}: PanelProps) {
  const reduced = useReducedMotion();
  const independent = useMemo(() => independentDomain(series.values), [series.values]);
  const target = scale === "shared" ? shared : independent;
  const lo = useMotionValue(target[0]);
  const hi = useMotionValue(target[1]);

  useEffect(() => {
    const spring = { type: "spring", stiffness: 170, damping: 26, mass: 1 } as const;
    const a = animate(lo, target[0], reduced ? { duration: 0 } : spring);
    const b = animate(hi, target[1], reduced ? { duration: 0 } : spring);
    return () => {
      a.stop();
      b.stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target[0], target[1], reduced]);

  const [paths, setPaths] = useState(() => ({
    line: linePath(series.values, target),
    area: areaPath(series.values, target),
  }));
  const syncPaths = useCallback(() => {
    const domain: Domain = [lo.get(), hi.get()];
    setPaths({ line: linePath(series.values, domain), area: areaPath(series.values, domain) });
  }, [lo, hi, series.values]);
  useMotionValueEvent(lo, "change", syncPaths);
  useMotionValueEvent(hi, "change", syncPaths);
  const ghost = useMemo(() => linePath(totals, ghostDomain(totals)), [totals]);
  const last = series.values[series.values.length - 1] ?? 0;
  const endTop = useTransform([lo, hi], ([l, h]: number[]) => `${yFor(last, [l ?? 0, h ?? 1])}%`);
  const crossTop = useTransform([crosshair, lo, hi], ([index, l, h]: number[]) => {
    const clamped = Math.min(Math.max(index ?? 0, 0), series.values.length - 1);
    const base = Math.floor(clamped);
    const next = Math.min(base + 1, series.values.length - 1);
    const value =
      (series.values[base] ?? 0) +
      ((series.values[next] ?? 0) - (series.values[base] ?? 0)) * (clamped - base);
    return `${yFor(value, [l ?? 0, h ?? 1])}%`;
  });
  const crossLeft = useTransform(
    crosshair,
    (index) => `${(index / Math.max(1, series.values.length - 1)) * 100}%`,
  );

  const tickValues = useMemo(() => {
    const own = ticksFor(series.values, independent, "independent");
    const common = ticksFor(series.values, shared, "shared");
    return [...new Set([...own, ...common])].sort((a, b) => a - b).map((value) => ({
      value,
      active: (scale === "shared" ? common : own).includes(value),
    }));
  }, [series.values, independent, shared, scale]);

  return (
    <motion.li
      layout
      transition={
        reduced
          ? { duration: 0 }
          : { type: "spring", stiffness: 360, damping: 38, mass: 1 }
      }
      className="bg-surface shadow-[inset_-1px_-1px_0_var(--border-subtle)] rtl:shadow-[inset_1px_-1px_0_var(--border-subtle)]"
    >
      <div
        className={cn(
          "flex flex-col gap-[2px] p-4 transition-opacity duration-200 @min-[560px]:px-5 @min-[560px]:pb-[18px]",
          dimmed && "opacity-[0.68]",
        )}
      >
        <div className="flex items-baseline justify-between gap-2 @max-[559px]:flex-col @max-[559px]:items-start @max-[559px]:justify-start @max-[559px]:gap-0">
          <h3 className="min-w-0 truncate font-[family-name:var(--font-display)] text-[13px] leading-[14.3px] font-medium tracking-[-0.43px]">
            {series.name}
          </h3>
          <span className="shrink-0 tabular-nums @max-[559px]:text-[14px] @max-[559px]:leading-[20.3px] @max-[559px]:font-medium">
            <bdi dir="ltr">{formatValue(displayValue)}</bdi>
          </span>
        </div>
        <TrendLine growth={growth} flat={flat} compareLabel={compareLabel} />
        <div
          dir="ltr"
          data-sm-plot=""
          aria-hidden="true"
          className="relative mt-[12px] h-[76px] pe-11 @min-[560px]:h-[92px] @min-[560px]:pe-10 @min-[880px]:h-[104px]"
        >
          <div className="absolute inset-0 overflow-hidden">
            {tickValues.map((tick) => (
              <TickLayer
                key={tick.value}
                value={tick.value}
                lo={lo}
                hi={hi}
                active={tick.active}
                label={formatTick(tick.value)}
                reduced={reduced}
              />
            ))}
          </div>
          <div className="relative h-full">
            <svg
              viewBox="0 0 1000 100"
              preserveAspectRatio="none"
              className="block h-full w-full overflow-visible"
            >
              <path
                d={ghost}
                fill="none"
                strokeWidth="1"
                strokeDasharray="3 3"
                vectorEffect="non-scaling-stroke"
                className="stroke-(--sm-muted)"
              />
              <path
                d={paths.area}
                className="fill-(--sm-accent)"
                style={{ fillOpacity: "var(--sm-fill)" }}
              />
              <path
                d={paths.line}
                fill="none"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
                className="stroke-(--sm-accent)"
              />
            </svg>
            <motion.span
              style={{ top: endTop }}
              className="absolute end-0 h-[6px] w-[6px] -translate-y-1/2 translate-x-1/2 rounded-full bg-(--sm-accent)"
            />
            <motion.div
              style={{ left: crossLeft }}
              animate={{ opacity: crosshairActive ? 1 : 0 }}
              transition={{ duration: reduced ? 0 : 0.14 }}
              className="absolute inset-y-0 w-0"
            >
              <span className="absolute -top-[6px] -bottom-[6px] start-0 w-px -translate-x-1/2 bg-foreground opacity-[0.28]" />
              <motion.span
                style={{ top: crossTop }}
                className="absolute start-0 h-[9px] w-[9px] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-(--sm-accent) bg-surface"
              />
            </motion.div>
          </div>
        </div>
      </div>
    </motion.li>
  );
}

function TickLayer({
  value,
  lo,
  hi,
  active,
  label,
  reduced,
}: {
  value: number;
  lo: MotionValue<number>;
  hi: MotionValue<number>;
  active: boolean;
  label: string;
  reduced: boolean | null;
}) {
  const transform = useTransform(
    [lo, hi],
    ([l, h]: number[]) => `translateY(${yFor(value, [l ?? 0, h ?? 1])}%)`,
  );
  return (
    <motion.div
      style={{ transform }}
      animate={{ opacity: active ? 1 : 0 }}
      transition={{ duration: reduced ? 0 : 0.25 }}
      className="pointer-events-none absolute inset-0"
    >
      <span className="absolute start-0 top-0 h-px bg-(--border-subtle) end-11 @min-[560px]:end-10" />
      <span className="absolute end-0 top-0 w-[34px] -translate-y-1/2 text-end text-[12px] leading-[12px] whitespace-nowrap @min-[560px]:tracking-[0.8px] rtl:-translate-x-[4px] rtl:tracking-[-0.065px] text-(--sm-muted)">
        {label}
      </span>
    </motion.div>
  );
}
