export const VIEW = 220;
export const CENTER = VIEW / 2;
export const OUTER_TICK_RADIUS = 99.5;

export interface RingGeometry {
  /** Middle radius of the tick ring in viewBox units. */
  tickRadius: number;
  tickInner: number;
  tickOuter: number;
  tickCount: number;
  /** Radius of the inner second-lap arc. */
  lapRadius: number;
  /** Stroke width of the progress mask that sweeps over the ticks. */
  maskWidth: number;
  /** Top offset and height of the dial marker, as a fraction of the dial box. */
  markerTop: number;
  markerHeight: number;
  /** Radius of the matching ring in the 32 unit week-picker mini dial. */
  miniRadius: number;
}

export interface DialGeometry {
  rings: RingGeometry[];
}

/**
 * Concentric tick-ring layout inside the fixed 220 unit viewBox.
 * Each ring sits 20 units inside the previous one; beyond five rings the spacing
 * tightens so every ring, second lap, and marker still fits inside the dial.
 */
export function dialGeometry(count: number): DialGeometry {
  const total = Math.max(0, Math.floor(count));
  const spacing = total <= 5 ? 20 : 80 / (total - 1);
  const halfTick = Math.min(5.5, spacing * 0.275);
  const maskWidth = Math.min(17, spacing * 0.85);
  const markerHeight = 17 / VIEW;
  const miniSpacing = total <= 4 ? 4.5 : 11.5 / Math.max(1, total - 1);
  const rings: RingGeometry[] = Array.from({ length: total }, (_, index) => {
    const tickRadius = OUTER_TICK_RADIUS - index * spacing;
    return {
      tickRadius,
      tickInner: tickRadius - halfTick,
      tickOuter: tickRadius + halfTick,
      tickCount: Math.max(16, 56 - index * 12),
      lapRadius: tickRadius - Math.min(10.5, spacing * 0.525),
      maskWidth,
      markerTop: (CENTER - tickRadius - 8.5) / VIEW,
      markerHeight,
      miniRadius: Math.max(2, 14 - index * miniSpacing),
    };
  });
  return { rings };
}

/** Radius of the ring at `index` inside the week-picker mini dial. */
export function miniRadius(index: number, count: number): number {
  const miniSpacing = count <= 4 ? 4.5 : 11.5 / Math.max(1, count - 1);
  return Math.max(2, 14 - index * miniSpacing);
}
