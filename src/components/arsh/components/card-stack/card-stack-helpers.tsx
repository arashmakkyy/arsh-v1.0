"use client";

import type { ReactNode } from "react";
import { motion } from "motion/react";
import type { MotionValue } from "motion/react";
import { motionTokens } from "./motion";
import styles from "./card-stack.classes";

export type CardDecision = "left" | "right";

export type Point = { x: number; y: number };

export type Exit = Point & { tilt: number };

export type Return = Exit & { delay: number };

/** Cards rendered in the stack. The last one waits invisibly one step behind and fades in as it rises. */
export const VISIBLE = 4;

/** How far each card behind peeks out below the one in front, and how much smaller it is. */
export const PEEK = 12;

export const SHRINK = .05;

/** How far the cards behind rise while the top card is dragged away, in stack steps. */
export const LIFT = .4;

/** Drag distance at which the cards behind have fully risen. */
export const LIFT_DISTANCE = 160;

/** Degrees of rotation per pixel of horizontal travel. */
export const ROTATE = .065;

/** A release faster than this (px/s) throws the card even when it has only moved a little. */
export const FLICK = 500;

/** Vertical travel is not a decision, so past a small free zone it resists like a rubber band. */
export const FREE_Y = 48;

export const STRETCH_Y = 140;

export const noop = () => () => {};

export const resistY = (raw: number) => {
  const distance = Math.abs(raw);
  return distance <= FREE_Y ? raw : Math.sign(raw) * (FREE_Y + (1 - 1 / ((distance - FREE_Y) * .55 / STRETCH_Y + 1)) * STRETCH_Y);
};

export const unresistY = (shown: number) => {
  const distance = Math.abs(shown);
  if (distance <= FREE_Y) return shown;
  const stretch = Math.min(distance - FREE_Y, STRETCH_Y - 1);
  return Math.sign(shown) * (FREE_Y + (1 / (1 - stretch / STRETCH_Y) - 1) * STRETCH_Y / .55);
};

export const clampUnit = (value: number) => Math.min(1, Math.max(0, value));

// motion: a thrown card's follow-through carries the gesture's velocity off screen, a physical effect
export const throwSpring = { type: "spring", visualDuration: .5, bounce: 0 } as const;

export const fadeOut = { duration: motionTokens.duration.standard, delay: .12, ease: [...motionTokens.ease.standard] } as const;

export const reducedFade = { duration: motionTokens.duration.fast, ease: "linear" } as const;

export function velocityOf(samples: { t: number; x: number; y: number }[], now: number): Point {
  const recent = samples.filter(sample => now - sample.t <= 80);
  const first = recent[0], last = recent[recent.length - 1];
  if (!first || !last || first === last || now - last.t > 60) return { x: 0, y: 0 };
  const seconds = (last.t - first.t) / 1000;
  return { x: (last.x - first.x) / seconds, y: (last.y - first.y) / seconds };
}

export interface CardProps {
  id: string;
  depth: number;
  decision: CardDecision | null;
  returnFrom?: Return;
  interactive: boolean;
  zIndex: number;
  label: string;
  labels: { left: string; right: string };
  lift: MotionValue<number>;
  reduced: boolean;
  fling: (id: string) => Point | undefined;
  onRelease: (id: string, offset: Point, velocity: Point, width: number) => boolean;
  onThrown: (id: string, exit: Exit) => void;
  onGone: (id: string) => void;
  children: ReactNode;
}

export function Control({ children, onClick, disabled, reduced, tone }: { children: ReactNode; onClick: () => void; disabled: boolean; reduced: boolean; tone?: "primary" | "quiet" }) {
  // aria-disabled keeps focus on the button when the stack runs out, instead of dropping it to the page.
  return <motion.button type="button" className={styles.control} data-tone={tone} aria-disabled={disabled || undefined} onClick={() => { if (!disabled) onClick(); }} whileTap={{ scale: reduced || disabled ? 1 : .97 }} transition={motionTokens.spring.snappy}>{children}</motion.button>;
}

/** Renders a custom empty state; the reset handler travels as a prop so render never touches the stack's refs. */
export function EmptySlot({ render, onReset }: { render: (reset: () => void) => ReactNode; onReset: () => void }) { return <>{render(onReset)}</>; }
