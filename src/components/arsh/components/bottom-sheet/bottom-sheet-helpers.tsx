"use client";

import * as DialogPrimitive from "@radix-ui/react-dialog";
import { motionTokens } from "./motion";

export type Stop = number | "closed";

export type Drag = { startY: number; origin: number; from: number; moved: boolean; samples: { t: number; y: number }[] };

/** Extra surface below the viewport, so an upward stretch never shows a gap under the sheet. */
export const EXTENSION = 160;

/** Enough travel below the edge to hide the floating shadow as well as the sheet. */
export const CLOSED_GAP = 40;

/** How far a release coasts, in seconds of its velocity, before the nearest detent is chosen. */
export const PROJECTION = .2;

/** A release faster than this (px/s) always moves at least one detent in its direction. */
export const FLICK = 320;

/** The limit an upward stretch approaches past the tallest detent. */
export const STRETCH = 120;

/** How much of the full dim remains at the smallest detent. */
export const LOW_DIM = .78;

export const settle = motionTokens.spring.smooth;

/** Leaving runs on the same panel spring, so a flick keeps its velocity through it. */
export const leave = motionTokens.spring.smooth;

export const fade = { duration: motionTokens.duration.fast, ease: [...motionTokens.ease.standard] as [number, number, number, number] };

/** iOS-style resistance: follows the finger at first, then approaches STRETCH. */
export const rubber = (distance: number) => (1 - 1 / (distance * .55 / STRETCH + 1)) * STRETCH;

export const unrubber = (stretch: number) => (1 / (1 - Math.min(stretch, STRETCH - 1) / STRETCH) - 1) * STRETCH / .55;

export const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export function velocityOf(samples: Drag["samples"], now: number) {
  const recent = samples.filter(sample => now - sample.t <= 80);
  const first = recent[0], last = recent[recent.length - 1];
  // A pause before letting go drops the momentum, so a slow, deliberate release settles where it is.
  if (!first || !last || last === first || now - last.t > 60) return 0;
  return (last.y - first.y) / ((last.t - first.t) / 1000);
}

export const BottomSheetClose = DialogPrimitive.Close;
