export const clamp = (v: number, lo: number, hi: number) =>
  Math.min(hi, Math.max(lo, v));

export interface PlacementInput {
  index: number;
  front: number;
  openIndex: number | null;
  fan: boolean;
  hovered: number | null;
  dragY: number;
}

/** One pure placement function of stack depth, fan, open amount and drag. */
export function placement({ index, front, openIndex, fan, hovered, dragY }: PlacementInput) {
  if (openIndex !== null) {
    if (index === openIndex) return { y: -3 + Math.max(0, dragY), scale: 0.9 };
    return { y: 387 - index * 8, scale: 0.95 - Math.abs(index - openIndex) * 0.02 };
  }
  const depth = index - front;
  if (depth < 0) return { y: 366, scale: 0.95 };
  const fanLift = fan ? 45 - depth * 30 : 0;
  const hoverLift = fan && hovered === index && depth > 0 ? -12 : 0;
  return {
    y: 100 - depth * 11.2 + fanLift + hoverLift + (depth === 0 ? dragY : 0),
    scale: 1 - depth * 0.05,
  };
}
