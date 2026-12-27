"use client";

import type { KeyboardEvent } from "react";
import { motion, useTransform, type MotionValue } from "motion/react";
import { motionTokens } from "./motion";
import styles from "./range-histogram-slider.classes";

interface ThumbProps { index: number; shown: MotionValue<number>; value: number; text: string; low: number; high: number; label: string; active: boolean; lifted: boolean; disabled?: boolean; reduced: boolean; onKeyDown: (event: KeyboardEvent<HTMLDivElement>) => void; }

export type Drag = { pointer: number; index: number | null; grab: number; x: number; raw: number; samples: { t: number; p: number }[] };

export const { spring } = motionTokens;

/** Motion drops velocity on time-defined springs, so anything a gesture hands off to runs the same spring written as stiffness and damping. */
export const physical = ({ visualDuration, bounce }: { visualDuration: number; bounce: number }) => { const root = (2 * Math.PI) / (visualDuration * 1.2); return { type: "spring" as const, stiffness: root * root, damping: 2 * (1 - bounce) * root, restDelta: .002, restSpeed: .02 }; };

export const thumbSpring = physical(spring.snappy);

export const kickSpring = physical(spring.morph);

/** Pixels of rubber-band travel past a limit, pixel reach of a bar edge on release, and the speed a key press at a limit strains with. */
export const STRETCH = 10, BIN_SNAP_PX = 9, BUMP_PX = 150;

export const rubber = (distance: number, limit = STRETCH) => Math.sign(distance) * (1 - 1 / (Math.abs(distance) * .55 / limit + 1)) * limit;

/** Where a release is heading, from a scroll-like deceleration (rate .99), in the same units as the velocity. */
export const project = (velocity: number) => velocity * .099;

/** Counts values into equal bars between `min` and `max`. The last bar keeps `max` itself. */
export function histogram(data: number[], min: number, max: number, bins: number) {
  const counts = new Array<number>(bins).fill(0);
  const width = (max - min) / bins || 1;
  for (const item of data) if (item >= min && item <= max) counts[Math.min(bins - 1, Math.floor((item - min) / width))]!++;
  return counts;
}

/** The thumb rides a layer as wide as the track, so a percentage transform places it without measuring. */
export function Thumb({ index, shown, value, text, low, high, label, active, lifted, disabled, reduced, onKeyDown }: ThumbProps) {
  const x = useTransform(shown, current => `${current - 100}%`);
  return <motion.div className={styles.layer} style={{ x, zIndex: active ? 2 : 1 }}>
    <span className={styles.guide} data-on={lifted || undefined} aria-hidden="true" />
    <motion.div role="slider" data-thumb="" data-index={index} className={styles.thumb} tabIndex={disabled ? -1 : 0} aria-label={label} aria-valuemin={low} aria-valuemax={high} aria-valuenow={value} aria-valuetext={text} aria-orientation="horizontal" aria-disabled={disabled || undefined}
      initial={false} animate={{ scale: lifted ? 1.18 : 1 }} transition={reduced ? { duration: 0 } : spring.snappy} onKeyDown={onKeyDown} />
  </motion.div>;
}
