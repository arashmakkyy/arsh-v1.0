/** Rail geometry measured from the reference at settled positions. */

/** Card width for a root width: wide rails cap at 223, narrow rails grow. */
export function cardWidth(rootWidth: number): number {
  if (rootWidth >= 640) return Math.min(223, rootWidth * 0.31);
  return Math.max(168, Math.min(228, rootWidth * 0.54));
}

export function stageHeight(rootWidth: number, width: number): number {
  const cardHeight = width * 1.25;
  return rootWidth >= 640 ? cardHeight + width * 0.28 : cardHeight + 30;
}

export function cardTop(rootWidth: number): number {
  return rootWidth >= 640 ? 8 : 0;
}

export function reflectionHeight(rootWidth: number, width: number): number {
  return rootWidth >= 640 ? width * 0.188 : 0;
}

/** Horizontal offset stops (in card widths) at integer distances 0..5. */
const TX_STOPS = [0, 0.8, 1.168, 1.297, 1.426, 1.555];

function smooth(a: number, b: number, t: number): number {
  const s = t * t * (3 - 2 * t);
  return a + (b - a) * s;
}

/** Offset in card widths for a fractional distance from the front. */
export function offsetX(distance: number): number {
  const a = Math.abs(distance);
  const i = Math.min(Math.floor(a), TX_STOPS.length - 2);
  const from = TX_STOPS[i] ?? 0;
  const to = TX_STOPS[i + 1] ?? from;
  return Math.sign(distance) * smooth(from, to, Math.min(a - i, 1));
}

/** Side-card spacing shrinks on narrow rails so neighbours stay in frame. */
export function spacingScale(rootWidth: number): number {
  return clamp(0.523 + (rootWidth - 342) * 0.0012, 0.45, 0.8) / 0.8;
}

/** Depth in card widths: 0.38 at one step, then 0.14 per extra step. */
export function offsetZ(distance: number): number {
  const a = Math.abs(distance);
  return a === 0 ? 0 : -(0.24 + 0.14 * a);
}

export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}
