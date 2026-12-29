/**
 * Trail spawn engine: pooled photo nodes animated with the Web Animations
 * API on transform and opacity only, so a long trail never grows the DOM
 * and every frame stays on the compositor.
 */

import { motionTokens } from "../../lib/motion-tokens";

const [ex1, ey1, ex2, ey2] = motionTokens.ease.standard;
const EASE_STANDARD = `cubic-bezier(${ex1}, ${ey1}, ${ex2}, ${ey2})`;

export interface SpawnOptions {
  size: number;
  aspectRatio: number;
  lifetime: number;
  maxTilt: number;
  reduced: boolean;
}

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

/** Deterministic per-photo variation so the trail never looks stamped out. */
const vary = (seq: number, salt: number) => ((seq * salt) % 7) / 6 - 0.5;

/**
 * Pop one pooled photo in at (x, y): spring scale-up from 60%, lean with
 * horizontal speed plus a small fixed variation, drift on with the
 * pointer's momentum, then shrink and fade. Reduced motion keeps a calm
 * crossfade in place — no scale, tilt, or drift.
 */
export function spawnPhoto(
  node: HTMLDivElement,
  seq: number,
  x: number,
  y: number,
  vx: number,
  vy: number,
  opts: SpawnOptions,
) {
  const width = opts.size * (opts.reduced ? 1 : 0.94 + vary(seq, 29) * 0.1);
  const height = width / opts.aspectRatio;
  node.style.width = `${width}px`;
  node.style.height = `${height}px`;
  node.style.zIndex = String(seq + 1);
  for (const animation of node.getAnimations()) animation.cancel();

  const left = x - width / 2;
  const top = y - height / 2;
  const fade = 420;
  const total = opts.lifetime + fade;

  if (opts.reduced) {
    node.animate(
      [
        { transform: `translate3d(${left}px, ${top}px, 0)`, opacity: 0 },
        { opacity: 1, offset: Math.min(0.25, 180 / total) },
        { opacity: 1, offset: opts.lifetime / total },
        { opacity: 0 },
      ],
      { duration: total, easing: "ease-in-out", fill: "forwards" },
    );
    return;
  }

  const tilt =
    clamp(vx / 1500, -1, 1) * opts.maxTilt + vary(seq, 37) * 5;
  const driftX = clamp(vx * 0.085, -52, 52);
  const driftY = clamp(vy * 0.085, -40, 40) - 6;
  const at = (dx: number, dy: number, rotate: number, scale: number) =>
    `translate3d(${left + dx}px, ${top + dy}px, 0) rotate(${rotate}deg) scale(${scale})`;
  const enter = Math.min(0.34, 320 / total);
  const hold = opts.lifetime / total;

  node.animate(
    [
      {
        transform: at(0, 0, tilt * 0.35, 0.6),
        opacity: 0,
        easing: "cubic-bezier(0.34, 1.45, 0.64, 1)",
      },
      {
        transform: at(driftX * 0.4, driftY * 0.4, tilt, 1),
        opacity: 1,
        offset: enter,
        easing: EASE_STANDARD,
      },
      {
        transform: at(driftX, driftY, tilt * 1.12, 0.94),
        opacity: 1,
        offset: hold,
        easing: "cubic-bezier(0.55, 0, 0.85, 0.4)",
      },
      { transform: at(driftX * 1.22, driftY * 1.22 - 4, tilt * 1.2, 0.86), opacity: 0 },
    ],
    { duration: total, fill: "forwards" },
  );
}

/** Point along the intro S-curve at t in [0, 1], in root-local px. */
export function introPoint(t: number, width: number, height: number) {
  const x = (0.19 + 0.68 * t) * width;
  const y =
    (0.66 - 0.36 * Math.sin(Math.PI * Math.pow(t, 0.75)) + 0.12 * t * t) *
    height;
  return { x, y };
}
