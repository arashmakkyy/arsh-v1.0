import type { SpoilerEntry } from "./types";

/** One spoiler's grains, held in typed arrays (home, offset, velocity, …). */
export interface GrainField {
  entry: SpoilerEntry;
  count: number;
  hx: Float32Array;
  hy: Float32Array;
  ox: Float32Array; // spring offset from home (pointer stirring / settle)
  oy: Float32Array;
  vx: Float32Array;
  vy: Float32Array;
  fx: Float32Array; // fly-out position once released
  fy: Float32Array;
  phase: Float32Array;
  rate: Float32Array;
  size: Float32Array;
  alpha: Float32Array;
  state: Uint8Array; // 0 resting, 1 flying out, 2 gone, 3 settling in
  delay: Float32Array; // ms until this grain joins the wave
  color: string; // "r,g,b"
  veilAnim: { start: number; from: number; to: number; cx: number; cy: number } | null;
  waveStart: number;
}

const MAX_GRAINS = 3400;

export function colorToRgb(color: string): string {
  const c = document.createElement("canvas");
  c.width = c.height = 1;
  const ctx = c.getContext("2d", { willReadFrequently: true });
  if (!ctx) return "128,128,128";
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, 1, 1);
  const d = ctx.getImageData(0, 0, 1, 1).data;
  return `${d[0]!},${d[1]!},${d[2]!}`;
}

/** Line boxes (text) or the block box (media), root-relative. */
export function boxesOf(root: HTMLElement, entry: SpoilerEntry) {
  const rootRect = root.getBoundingClientRect();
  const rects = entry.media
    ? [entry.el.getBoundingClientRect()]
    : [...entry.el.getClientRects()];
  return rects
    .filter((r) => r.width > 2 && r.height > 2)
    .map((r) => ({
      x: r.left - rootRect.left,
      y: r.top - rootRect.top,
      w: r.width,
      h: r.height,
    }));
}

export function buildField(
  root: HTMLElement,
  entry: SpoilerEntry,
  densityProp: number,
): GrainField {
  const boxes = boxesOf(root, entry);
  const fontSize = parseFloat(getComputedStyle(entry.el).fontSize) || 13;
  const density = Math.min(1.6, Math.max(0.4, densityProp));
  const lineH = (h: number) => (entry.media ? h : Math.min(h, fontSize * 1.25));
  let total = 0;
  const areas = boxes.map((b) => {
    const area = Math.max(0, b.w - 2) * lineH(b.h);
    total += area;
    return area;
  });
  const divisor = entry.media ? 19 : 7.5;
  const count = Math.min(
    MAX_GRAINS,
    Math.max(boxes.length ? 24 : 0, Math.round((total / divisor) * density)),
  );
  const f: GrainField = {
    entry,
    count,
    hx: new Float32Array(count),
    hy: new Float32Array(count),
    ox: new Float32Array(count),
    oy: new Float32Array(count),
    vx: new Float32Array(count),
    vy: new Float32Array(count),
    fx: new Float32Array(count),
    fy: new Float32Array(count),
    phase: new Float32Array(count),
    rate: new Float32Array(count),
    size: new Float32Array(count),
    alpha: new Float32Array(count),
    state: new Uint8Array(count),
    delay: new Float32Array(count),
    color: colorToRgb(
      getComputedStyle(entry.media ? (entry.veil ?? entry.el) : entry.el).color,
    ),
    veilAnim: null,
    waveStart: -1,
  };
  let i = 0;
  boxes.forEach((b, bi) => {
    const n =
      bi === boxes.length - 1 ? count - i : Math.round((areas[bi]! / total) * count);
    const h = lineH(b.h);
    const y0 = b.y + (b.h - h) / 2;
    for (let k = 0; k < n && i < count; k++, i++) {
      f.hx[i] = b.x + 1 + Math.random() * Math.max(1, b.w - 2);
      f.hy[i] = y0 + Math.random() * h;
      f.fx[i] = f.hx[i]!;
      f.fy[i] = f.hy[i]!;
      f.phase[i] = Math.random() * Math.PI * 2;
      f.rate[i] = 0.0016 + Math.random() * 0.0032;
      f.size[i] = Math.random() < 0.72 ? 1 : 1.6;
      f.alpha[i] = 0.45 + Math.random() * 0.55;
      f.state[i] = entry.revealed ? 2 : 0;
    }
  });
  f.count = i;
  return f;
}
