export interface Pose {
  x: number;
  y: number;
  rotate: number;
  scale: number;
}

/** Fan geometry measured from the reference at full stage width. */
export function closedPose(d: number, s: number): Pose {
  return { x: 12 * d * s, y: (35 + 2 * d * d) * s, rotate: 4 * d, scale: 0.44 * s };
}

export function openPose(d: number, s: number, lift: number, nudge: number): Pose {
  const x = (140 * Math.sin((d * 13 * Math.PI) / 180)) / Math.sin((26 * Math.PI) / 180);
  return {
    x: x * s + nudge,
    y: (-146 + 8 * d * d - lift) * s,
    rotate: 13 * d,
    scale: 0.5 * s * (lift > 0 ? 1.04 : 1),
  };
}

export function previewPose(s: number, fit: number): Pose {
  return { x: 0, y: -54 * s, rotate: 0, scale: fit };
}

/** Stage-width scale: full size from 460px up, floored at 55% on narrow phones. */
export function stageScale(width: number): number {
  if (!width) return 1;
  return Math.min(1, Math.max(0.55, width / 460));
}
