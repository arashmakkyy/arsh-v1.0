"use client";

import { motionTokens } from "./motion";

export type Metrics = { w: number; h: number; bw: number; bh: number; aw: number; ah: number };

export type Drag = { pointer: number; grab: number; press: boolean; started: boolean; x: number; y: number; raw: number };

export const { spring } = motionTokens;

/** Motion drops velocity on time-defined springs, so hand-offs run the same springs written as stiffness and damping, settling far below a pixel. */
export const physical = ({ visualDuration, bounce }: { visualDuration: number; bounce: number }) => { const root = (2 * Math.PI) / (visualDuration * 1.2); return { type: "spring" as const, stiffness: root * root, damping: 2 * (1 - bounce) * root, restDelta: .002, restSpeed: .02 }; };

export const moveSpring = physical(spring.snappy);

export const turnSpring = physical(spring.morph);

export const kickSpring = physical(spring.morph);

/** The before side of a line through `center` at `angle`, cut from the frame: the clip while the divider turns. */
export function halfPlane(w: number, h: number, center: [number, number], angle: number) {
  const nx = -Math.cos(angle), ny = -Math.sin(angle);
  const side = ([x, y]: [number, number]) => (x - center[0]) * nx + (y - center[1]) * ny;
  const corners: [number, number][] = [[0, 0], [w, 0], [w, h], [0, h]];
  const points: [number, number][] = [];
  corners.forEach((corner, index) => {
    const next = corners[(index + 1) % 4]!, a = side(corner), b = side(next);
    if (a >= 0) points.push(corner);
    if ((a >= 0) !== (b >= 0)) { const t = a / (a - b); points.push([corner[0] + (next[0] - corner[0]) * t, corner[1] + (next[1] - corner[1]) * t]); }
  });
  return points.length ? `polygon(${points.map(([x, y]) => `${x.toFixed(2)}px ${y.toFixed(2)}px`).join(", ")})` : "inset(50%)";
}
