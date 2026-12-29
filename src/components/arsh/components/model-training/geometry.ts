import type { ResolvedConfig } from "./types";

/** Stage boundaries in seconds; one full run is 21s at speed 1. */
export const STAGE_STARTS = [0, 3.4, 6.2, 8.8, 16.8];
export const RUN_SECONDS = 21;
/** Representative still-frame time for each stage (reduced motion / held). */
export const STAGE_STILLS = [1.2, 4.8, 7.6, 13.4, 20.4];

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (t: number) => {
  const x = clamp01(t);
  return x * x * (3 - 2 * x);
};
export const easeOut = (t: number) => 1 - Math.pow(1 - clamp01(t), 3);

export function stageAt(t: number): number {
  let s = 0;
  for (let i = 0; i < STAGE_STARTS.length; i++) if (t >= (STAGE_STARTS[i] ?? 0)) s = i;
  return s;
}

export interface RunState {
  stage: number;
  stageProgress: number;
  /** Training progress 0..1 across epochs. */
  progress: number;
  epochFloat: number;
  loss: number;
  /** Probability of the first class. */
  probability: number;
  /** 0 waiting, 1 running, 2 passed. */
  evalState: 0 | 1 | 2;
  evalScore: number;
  started: boolean;
}

/** Loss at a fractional epoch: fast early fall, long tail to lossTo. */
export function lossAt(epochFloat: number, c: ResolvedConfig): number {
  const p = clamp01(epochFloat / c.epochs);
  if (p <= 0) return c.lossFrom;
  const shape = Math.pow(1 - p, 2.2);
  return c.lossTo + (c.lossFrom - c.lossTo) * shape;
}

export function runState(t: number, c: ResolvedConfig): RunState {
  const stage = stageAt(t);
  const start = STAGE_STARTS[stage] ?? 0;
  const end = STAGE_STARTS[stage + 1] ?? RUN_SECONDS;
  const stageProgress = clamp01((t - start) / (end - start));
  let epochFloat = 0;
  if (stage === 2) epochFloat = smooth(stageProgress);
  else if (stage === 3) epochFloat = 1 + (c.epochs - 1) * stageProgress;
  else if (stage === 4) epochFloat = c.epochs;
  const progress = clamp01(epochFloat / c.epochs);
  const probability = 0.5 + 0.47 * Math.pow(progress, 1.27);
  let evalState: 0 | 1 | 2 = 0;
  let evalScore = 0;
  if (stage === 4) {
    const run = clamp01(stageProgress / 0.62);
    evalScore = c.accuracy * easeOut(run);
    evalState = stageProgress >= 0.66 ? 2 : 1;
    if (evalState === 2) evalScore = c.accuracy;
  }
  return {
    stage,
    stageProgress,
    progress,
    epochFloat,
    loss: stage <= 2 ? c.lossFrom : lossAt(epochFloat, c),
    probability,
    evalState,
    evalScore,
    started: stage >= 2,
  };
}

export interface Layout {
  width: number;
  height: number;
  narrow: boolean;
  /** Node centres per layer. */
  nodes: { x: number; y: number }[][];
  plateW: number;
  nodeR: number;
  pitch: number;
  labelY: number;
  stackW: number;
  stackH: number;
  trainStack: { x: number; y: number };
  heldStack: { x: number; y: number };
  outX: number;
}

/**
 * Diagram geometry measured from the reference at 640px (wide) and 342px
 * (narrow, stacks above the network); x positions scale with width.
 */
export function layout(width: number, layers: number[]): Layout {
  const narrow = width < 480;
  const base = narrow ? 342 : 640;
  const sx = width / base;
  const pitch = narrow ? 36 : 44;
  const nodeR = narrow ? 5.5 : 6.5;
  const plateW = narrow ? 22 : 28;
  const centersX = narrow ? [39, 122, 205, 264] : [177, 294, 411, 528];
  const centerY = narrow ? 207 : 148;
  const nodes = layers.map((count, li) => {
    const cx = (centersX[li] ?? 0) * sx;
    return Array.from({ length: count }, (_, i) => ({
      x: cx,
      y: centerY + (i - (count - 1) / 2) * pitch,
    }));
  });
  return {
    width,
    height: narrow ? 301 : 316,
    narrow,
    nodes,
    plateW,
    nodeR,
    pitch,
    labelY: narrow ? 286 : 254,
    stackW: narrow ? 80 : 96,
    stackH: narrow ? 54 : 65,
    trainStack: narrow ? { x: 2, y: 52 } : { x: 2, y: 40 },
    heldStack: narrow ? { x: 106, y: 52 } : { x: 2, y: 180 },
    outX: (narrow ? 286 : 557) * sx,
  };
}

export interface Edge {
  from: { x: number; y: number };
  to: { x: number; y: number };
  gap: number;
  strong: boolean;
  w0: number;
  w1: number;
  path: string;
}

const hash = (a: number, b: number, c: number) => {
  const s = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453;
  return s - Math.floor(s);
};

/** Cubic connection path with horizontal handles, as in the reference. */
export function edgePath(a: { x: number; y: number }, b: { x: number; y: number }): string {
  const dx = Math.max(24, Math.abs(b.x - a.x) * 0.55);
  const dir = Math.sign(b.x - a.x) || 1;
  return `M ${a.x} ${a.y} C ${a.x + dir * dx} ${a.y}, ${b.x - dir * dx} ${b.y}, ${b.x} ${b.y}`;
}

export function buildEdges(lay: Layout): Edge[] {
  const edges: Edge[] = [];
  for (let gap = 0; gap < 3; gap++) {
    const from = lay.nodes[gap] ?? [];
    const to = lay.nodes[gap + 1] ?? [];
    // The useful connections: a seeded pick of three per gap.
    const scored = from.flatMap((_, i) => to.map((_, j) => ({ i, j, s: hash(gap, i, j) })));
    const strongSet = new Set(
      [...scored].sort((a, b) => b.s - a.s).slice(0, 3).map((e) => `${e.i}-${e.j}`),
    );
    from.forEach((a, i) =>
      to.forEach((b, j) => {
        const strong = strongSet.has(`${i}-${j}`);
        edges.push({
          from: a,
          to: b,
          gap,
          strong,
          w0: 0.85 + hash(i, j, gap + 9) * 0.35,
          w1: strong ? 2.05 + hash(j, i, gap + 4) * 0.25 : 0.7 + hash(j, i, gap + 7) * 0.36,
          path: edgePath(a, b),
        });
      }),
    );
  }
  return edges;
}

/** Point along an edge's cubic at parameter u. */
export function edgePoint(e: Edge, u: number): { x: number; y: number } {
  const dx = Math.max(24, Math.abs(e.to.x - e.from.x) * 0.55);
  const dir = Math.sign(e.to.x - e.from.x) || 1;
  const p0 = e.from;
  const p1 = { x: e.from.x + dir * dx, y: e.from.y };
  const p2 = { x: e.to.x - dir * dx, y: e.to.y };
  const p3 = e.to;
  const v = 1 - u;
  return {
    x: v ** 3 * p0.x + 3 * v * v * u * p1.x + 3 * v * u * u * p2.x + u ** 3 * p3.x,
    y: v ** 3 * p0.y + 3 * v * v * u * p1.y + 3 * v * u * u * p2.y + u ** 3 * p3.y,
  };
}
