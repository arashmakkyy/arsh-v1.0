"use client";

import { motionTokens } from "./motion";

export interface ElasticSliderMark { value: number; label?: string; }

export type Drag = { pointer: number; grab: number; samples: { t: number; p: number }[]; detent: number | null; edge: number; type: string };

export const { spring, duration, blur } = motionTokens;

export const enterEase = [...motionTokens.ease.enter] as [number, number, number, number];

export const exitEase = [...motionTokens.ease.standard] as [number, number, number, number];

/** Motion drops velocity on time-defined springs, so anything a gesture hands off to runs the same spring written as stiffness and damping. */
export const physical = ({ visualDuration, bounce }: { visualDuration: number; bounce: number }, restDelta = .002) => { const root = (2 * Math.PI) / (visualDuration * 1.2); return { type: "spring" as const, stiffness: root * root, damping: 2 * (1 - bounce) * root, restDelta, restSpeed: restDelta * 10 }; };

export const thumbSpring = physical(spring.snappy);

/** motion: the stretch lets go with more life than anything else here: it is the one thing the user threw, and the bounce is the point. */
export const snapBack = physical({ visualDuration: .5, bounce: .42 }, .05);

/** Pixels the track may stretch past a limit, the pixel reach of a detent, and the speed a key press at a limit hits the wall with. */
export const STRETCH = 26, DETENT_PX = 7, BUMP_PX = 260;

/** iOS style resistance: each pixel past the limit gives less, and never more than `limit`. */
export const rubber = (distance: number, limit = STRETCH) => Math.sign(distance) * (1 - 1 / (Math.abs(distance) * .55 / limit + 1)) * limit;

export const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));

export const decimalsOf = (value: number) => (String(value).split(".")[1] ?? "").length;

export const bubbleIn = { opacity: 0, scale: .7, y: 6, filter: `blur(${blur.subtle}px)` };

export const bubbleRest = { opacity: 1, scale: 1, y: 0, filter: "blur(0px)", transitionEnd: { filter: "none" } };

export const bubbleOut = { opacity: 0, scale: .85, y: 4, filter: `blur(${blur.subtle}px)`, transition: { duration: duration.instant, ease: exitEase } };

export const bubbleEnter = { ...spring.snappy, opacity: { duration: duration.fast, ease: enterEase }, filter: { duration: duration.fast, ease: enterEase } };
