import type { CSSProperties } from "react";
import { motion } from "motion/react";
import { motionTokens, pickTransition } from "./motion";
import type { HorizonSeries, HorizonTick } from "./types";

export const GRID =
  "[grid-template-columns:var(--hc-name)_minmax(0,1fr)_var(--hc-value)]";

interface RowProps {
  row: HorizonSeries;
  below: string;
  above: string;
  lastIndex: number;
  valueLabel: string;
  reduce: boolean | null;
}

/** One folded series: name, unit-box horizon plot, value on the selected day. */
export function HorizonRow({ row, below, above, lastIndex, valueLabel, reduce }: RowProps) {
  const layer = (side: "below" | "above", index: number) => (
    <path
      key={`${side}-${index}`}
      d={side === "below" ? below : above}
      style={
        {
          fill: side === "below" ? "var(--hc-below)" : "var(--hc-above)",
          fillOpacity: "var(--alpha)",
          transform: `translateY(${index}px) scaleY(var(--bands))`,
          transformOrigin: "0 0",
        } as CSSProperties
      }
    />
  );

  return (
    <motion.li
      layout
      transition={pickTransition(reduce, {
        ...motionTokens.spring.smooth,
        damping: 38,
      })}
      className={`grid h-9 items-center gap-x-[var(--hc-gap)] bg-surface px-[var(--hc-pad)] shadow-[inset_0_-1px_0_var(--border-subtle)] @max-[559px]:h-[34px] ${GRID}`}
    >
      <span className="truncate text-secondary @max-[559px]:text-[12px] @max-[559px]:leading-[16.8px]">
        <bdi dir="ltr">{row.name}</bdi>
      </span>
      <div
        dir="ltr"
        className="h-7 overflow-hidden rounded-[4px] bg-surface-muted @max-[559px]:h-[26px]"
      >
        <svg
          aria-hidden="true"
          viewBox={`0 0 ${Math.max(lastIndex, 1)} 1`}
          preserveAspectRatio="none"
          className="block h-full w-full"
        >
          {[1, 2, 3, 4].map((index) => layer("below", index))}
          {[1, 2, 3, 4].map((index) => layer("above", index))}
        </svg>
      </div>
      <span className="text-end whitespace-nowrap tabular-nums @max-[559px]:text-[12px] @max-[559px]:leading-[16.8px]">
        <bdi dir="ltr">{valueLabel}</bdi>
      </span>
    </motion.li>
  );
}

interface AxisProps {
  ticks: HorizonTick[];
  lastIndex: number;
}

/** Month ticks under the shared plot column; time always runs start to end. */
export function HorizonAxis({ ticks, lastIndex }: AxisProps) {
  return (
    <div
      aria-hidden="true"
      className={`grid h-[26px] gap-x-[var(--hc-gap)] px-[var(--hc-pad)] pt-[10px] ${GRID}`}
    >
      <span />
      <div dir="ltr" className="relative h-4">
        {ticks.map((tick) => (
          <span
            key={`${tick.index}-${tick.label}`}
            style={{
              insetInlineStart: `${lastIndex === 0 ? 0 : (tick.index / lastIndex) * 100}%`,
            }}
            className="absolute top-0 border-s border-border ps-1 text-[12px] leading-4 whitespace-nowrap text-muted"
          >
            {tick.label}
          </span>
        ))}
      </div>
      <span />
    </div>
  );
}
