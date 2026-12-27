"use client";

import type { ReactNode, Ref } from "react";
import { motion, useTransform } from "motion/react";
import type { MotionValue, TargetAndTransition } from "motion/react";
import { motionTokens } from "./motion";
import styles from "./carousel.classes";

export type Drag = { pointer: number; startX: number; startY: number; origin: number; from: number; locked: "x" | "y" | null; caught: boolean; samples: [number, number][] };

/** Movement before a press is read as a drag or handed to the page as a vertical scroll. */
export const SLOP = 6;

/** Release speed in px/s that always moves at least one slide. */
export const FLICK = 360;

/** Width of a resting dot and of the active pill, in px. */
export const DOT = 6, PILL = 22;

/** Scale and opacity of a slide one full step from the center. */
export const SCALE = .9, DIM = .5;

export const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/** Momentum projection with a paging deceleration rate: where a flick would come to rest. */
export const project = (velocity: number, rate = .995) => velocity / 1000 * rate / (1 - rate);

/** Past an edge every pixel costs more, like pulling against elastic. */
export const rubber = (overshoot: number, dimension: number) => overshoot * dimension * .55 / (dimension + .55 * overshoot);

export const unrubber = (distance: number, dimension: number) => distance * dimension / (.55 * Math.max(1, dimension - distance));

export const defaultSlideLabel = (index: number, count: number) => `${index + 1} of ${count}`;

export const subscribeNothing = () => () => {};

export const iconIn: TargetAndTransition = { opacity: 0, scale: .6, filter: `blur(${motionTokens.blur.subtle}px)` };

export const iconRest: TargetAndTransition = { opacity: 1, scale: 1, filter: "blur(0px)" };

export const iconOut: TargetAndTransition = { ...iconIn, transition: { duration: motionTokens.duration.fast, ease: [...motionTokens.ease.standard] } };

export const iconEnter = { ...motionTokens.spring.snappy, opacity: { duration: motionTokens.duration.fast, ease: [...motionTokens.ease.enter] }, filter: { duration: motionTokens.duration.fast, ease: [...motionTokens.ease.enter] } } as const;

export function velocityOf(samples: [number, number][], now: number) {
  const recent = samples.filter(([time]) => now - time <= 90);
  if (recent.length < 2 || now - recent[recent.length - 1]![0] > 50) return 0;
  const [firstTime, firstX] = recent[0]!, [lastTime, lastX] = recent[recent.length - 1]!;
  return lastTime > firstTime ? (lastX - firstX) / ((lastTime - firstTime) / 1000) : 0;
}

/** A slide shrinks and dims with its distance from the center, read straight from the track position so it never lags the finger. */
export function Slide({ id, index, progress, active, label, children }: { id: string; index: number; progress: MotionValue<number>; active: boolean; label: string; children: ReactNode }) {
  const scale = useTransform(progress, [index - 1, index, index + 1], [SCALE, 1, SCALE]);
  const opacity = useTransform(progress, [index - 1, index, index + 1], [DIM, 1, DIM]);
  return <motion.div id={id} className={styles.slide} role="tabpanel" aria-roledescription="slide" aria-label={label} inert={!active} style={{ scale, opacity }}>{children}</motion.div>;
}

/** Each indicator grows toward a pill as the track nears its slide, so the pill hands over continuously instead of hopping. */
export function Dot({ index, last, progress, drain, selected, label, controls, tabRef, onSelect }: { index: number; last: number; progress: MotionValue<number>; drain: MotionValue<number>; selected: boolean; label: string; controls: string; tabRef: Ref<HTMLButtonElement>; onSelect: () => void }) {
  const emphasis = useTransform(progress, value => Math.max(0, 1 - Math.abs(clamp(value, 0, last) - index)));
  const width = useTransform(emphasis, value => DOT + (PILL - DOT) * value);
  return <button ref={tabRef} type="button" role="tab" className={styles.tab} aria-selected={selected} aria-controls={controls} aria-label={label} tabIndex={selected ? 0 : -1} onClick={onSelect}>
    <motion.span className={styles.dot} style={{ width }} aria-hidden="true">
      <motion.span className={styles.dotFill} style={{ opacity: emphasis }} />
      <motion.span className={styles.dotDrain} style={{ scaleX: drain }} />
    </motion.span>
  </button>;
}
