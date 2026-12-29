"use client";

import { motion, useTransform, type MotionValue } from "motion/react";
import { pickTransition } from "../../lib/motion-tokens";
import {
  fillColor,
  measureText,
  NAME_FONT,
  seriesColor,
  type OutsidePlacement,
  type PlacedSegment,
} from "./math";
import { RollingNumber } from "./number";

export const edgeSpring = {
  type: "spring",
  stiffness: 300,
  damping: 34,
  mass: 1,
} as const;

/** One full-width segment layer cut to its share with an animated clip-path. */
export function SegmentLayer({
  placed,
  start,
  end,
  barWidth,
  rtl,
  opacity,
  fit,
  shareText,
  reduced,
}: {
  placed: PlacedSegment;
  start: MotionValue<number>;
  end: MotionValue<number>;
  barWidth: number;
  rtl: boolean;
  opacity: number;
  fit: "name" | "share" | "none";
  shareText: string;
  reduced: boolean;
}) {
  const atStart = placed.start <= 0.0001;
  const atEnd = placed.end >= 0.9999;
  const clipPath = useTransform([start, end], ([s, e]: number[]) => {
    const inlineStart = atStart ? "0%" : `calc(${(s! * 100).toFixed(3)}% + 1px)`;
    const inlineEnd = atEnd ? "0%" : `calc(${((1 - e!) * 100).toFixed(3)}% + 1px)`;
    return rtl
      ? `inset(0px ${inlineStart} 0px ${inlineEnd} round 4px)`
      : `inset(0px ${inlineEnd} 0px ${inlineStart} round 4px)`;
  });
  const capX = useTransform(end, (e) => (rtl ? 4 - e * barWidth : e * barWidth - 4));
  const labelX = useTransform(start, (s) =>
    rtl ? -(s * barWidth + 10) : s * barWidth + 10,
  );
  const nameWidth = measureText(placed.segment.label, NAME_FONT);
  return (
    <motion.div
      aria-hidden="true"
      className="absolute inset-0"
      style={{
        clipPath,
        backgroundColor: fillColor(placed.index, placed.segment.color),
      }}
      initial={false}
      animate={{ opacity }}
      transition={pickTransition(reduced, { duration: 0.22, ease: [0.22, 1, 0.36, 1] })}
    >
      <motion.span
        className="absolute start-0 top-0 h-full w-[3px]"
        style={{
          x: capX,
          backgroundColor: seriesColor(placed.index, placed.segment.color),
        }}
      />
      <motion.span
        className="absolute start-0 top-0 flex h-full items-center text-[12px] leading-[1.45] text-foreground"
        style={{ x: labelX }}
        initial={false}
        animate={{ opacity: fit === "none" ? 0 : 1 }}
        transition={pickTransition(reduced, { duration: 0.18, ease: [0.22, 1, 0.36, 1] })}
      >
        <motion.span
          className="overflow-hidden whitespace-nowrap"
          initial={false}
          animate={{
            width: fit === "name" ? nameWidth + 1 : 0,
            opacity: fit === "name" ? 1 : 0,
            marginInlineEnd: fit === "name" ? 5 : 0,
          }}
          transition={pickTransition(reduced, edgeSpring)}
        >
          <bdi dir="ltr">{placed.segment.label}</bdi>
        </motion.span>
        <span className="font-medium">
          <RollingNumber text={shareText} value={placed.share * 100} />
        </span>
      </motion.span>
    </motion.div>
  );
}

/** The lane under the bar holding labels that did not fit inside, on leader lines. */
export function OutsideLane({
  placements,
  segmentCentres,
  labels,
  barWidth,
  rtl,
  reduced,
}: {
  placements: OutsidePlacement[];
  segmentCentres: Map<string, number>;
  labels: Map<string, { name: string; shareText: string; share: number }>;
  barWidth: number;
  rtl: boolean;
  reduced: boolean;
}) {
  const open = placements.length > 0;
  const physical = (centre: number) => (rtl ? barWidth - centre : centre);
  return (
    <motion.div
      aria-hidden="true"
      className="relative -mt-3 overflow-hidden"
      initial={false}
      animate={{ height: open ? 40 : 0, opacity: open ? 1 : 0 }}
      transition={pickTransition(reduced, edgeSpring)}
    >
      <svg
        className="absolute start-0 top-0"
        width={barWidth}
        height={40}
        aria-hidden="true"
      >
        {placements.map((p) => {
          const from = physical(segmentCentres.get(p.id) ?? p.centre);
          const to = physical(p.centre);
          return (
            <motion.path
              key={p.id}
              fill="none"
              strokeWidth={1}
              className="stroke-[color-mix(in_oklab,var(--foreground)_14%,var(--surface))]"
              initial={false}
              animate={{ d: `M ${from} 0 C ${from} 10, ${to} 6, ${to} 15` }}
              transition={pickTransition(reduced, edgeSpring)}
            />
          );
        })}
      </svg>
      {placements.map((p) => {
        const label = labels.get(p.id)!;
        return (
          <motion.span
            key={p.id}
            className="absolute start-0 top-[18px] flex items-baseline gap-1 whitespace-nowrap text-[12px] leading-[1.4]"
            initial={false}
            animate={{ x: rtl ? p.width / 2 - p.centre : p.centre - p.width / 2 }}
            transition={pickTransition(reduced, edgeSpring)}
          >
            <span className="text-secondary">
              <bdi dir="ltr">{label.name}</bdi>
            </span>
            <span className="font-medium text-foreground">
              <RollingNumber text={label.shareText} value={label.share * 100} />
            </span>
          </motion.span>
        );
      })}
    </motion.div>
  );
}
