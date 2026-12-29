export interface Span {
  start: number;
  end: number;
}

export interface ChordLayout {
  arcs: Span[];
  /** subs[i][j] is the sub-arc on group i carrying the flow i -> j. */
  subs: Span[][];
  sent: number[];
  received: number[];
  total: number;
}

const PAD = 0.0728; // gap between neighbouring arcs, radians
const START = -Math.PI / 2;

export function computeLayout(matrix: number[][], count: number): ChordLayout {
  const sent = Array.from({ length: count }, (_, i) =>
    Array.from({ length: count }, (_, j) => (i === j ? 0 : Math.max(0, matrix[i]?.[j] ?? 0))).reduce(
      (a, b) => a + b,
      0,
    ),
  );
  const received = Array.from({ length: count }, (_, j) =>
    Array.from({ length: count }, (_, i) => (i === j ? 0 : Math.max(0, matrix[i]?.[j] ?? 0))).reduce(
      (a, b) => a + b,
      0,
    ),
  );
  const total = sent.reduce((a, b) => a + b, 0);
  const available = Math.PI * 2 - PAD * count;
  const arcs: Span[] = [];
  const subs: Span[][] = Array.from({ length: count }, () =>
    Array.from({ length: count }, () => ({ start: START, end: START })),
  );
  let cursor = START + PAD / 2;
  for (let i = 0; i < count; i++) {
    const span = total > 0 ? (sent[i]! / total) * available : 0;
    arcs.push({ start: cursor, end: cursor + span });
    // Sub-arcs follow ring order starting with the next group.
    let sub = cursor;
    for (let step = 1; step < count; step++) {
      const j = (i + step) % count;
      const flow = Math.max(0, matrix[i]?.[j] ?? 0);
      const width = total > 0 ? (flow / total) * available : 0;
      subs[i]![j] = { start: sub, end: sub + width };
      sub += width;
    }
    cursor += span + PAD;
  }
  return { arcs, subs, sent, received, total };
}

export function collapsedLayout(count: number): ChordLayout {
  const zero = () => ({ start: START, end: START });
  return {
    arcs: Array.from({ length: count }, zero),
    subs: Array.from({ length: count }, () => Array.from({ length: count }, zero)),
    sent: Array.from({ length: count }, () => 0),
    received: Array.from({ length: count }, () => 0),
    total: 0,
  };
}

const lerpSpan = (a: Span, b: Span, t: number): Span => ({
  start: a.start + (b.start - a.start) * t,
  end: a.end + (b.end - a.end) * t,
});

export function interpolateLayout(from: ChordLayout, to: ChordLayout, t: number): ChordLayout {
  const fallback = { start: START, end: START };
  return {
    arcs: to.arcs.map((arc, i) => lerpSpan(from.arcs[i] ?? fallback, arc, t)),
    subs: to.subs.map((row, i) =>
      row.map((sub, j) => lerpSpan(from.subs[i]?.[j] ?? fallback, sub, t)),
    ),
    sent: to.sent,
    received: to.received,
    total: to.total,
  };
}

export const polar = (c: number, r: number, angle: number) =>
  `${(c + r * Math.cos(angle)).toFixed(2)} ${(c + r * Math.sin(angle)).toFixed(2)}`;

export function arcPath(c: number, rOuter: number, rInner: number, span: Span): string {
  if (span.end - span.start < 0.0001) return "";
  const large = span.end - span.start > Math.PI ? 1 : 0;
  return [
    `M${polar(c, rOuter, span.start)}`,
    `A${rOuter} ${rOuter} 0 ${large} 1 ${polar(c, rOuter, span.end)}`,
    `L${polar(c, rInner, span.end)}`,
    `A${rInner} ${rInner} 0 ${large} 0 ${polar(c, rInner, span.start)}`,
    "Z",
  ].join("");
}

export function ribbonPath(c: number, r: number, a: Span, b: Span): string {
  if (a.end - a.start < 0.0001 && b.end - b.start < 0.0001) return "";
  const largeA = a.end - a.start > Math.PI ? 1 : 0;
  const largeB = b.end - b.start > Math.PI ? 1 : 0;
  return [
    `M${polar(c, r, a.start)}`,
    `A${r} ${r} 0 ${largeA} 1 ${polar(c, r, a.end)}`,
    `Q${c} ${c} ${polar(c, r, b.end)}`,
    `A${r} ${r} 0 ${largeB} 1 ${polar(c, r, b.start)}`,
    `Q${c} ${c} ${polar(c, r, a.start)}`,
    "Z",
  ].join("");
}
