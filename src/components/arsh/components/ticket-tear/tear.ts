/**
 * Ragged perforation geometry. The tear edge passes through the centre of
 * each punched hole (every 10px, first at y=5) and wanders between them
 * with a coarse wave plus fine fibre jitter. Points are sampled every
 * 1.25px and turned into clip-path polygons for the body, the remaining
 * stub, the loose flap, and the pale fibre rims just past the edge.
 */

const STEP = 1.25;
const HOLE = 10;

function hash(n: number): number {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

/** Signed wander of the edge away from the perforation line at height y. */
export function edgeOffset(y: number): number {
  const phase = ((y - HOLE / 2) % HOLE + HOLE) % HOLE;
  const envelope = Math.sin((phase / HOLE) * Math.PI);
  const coarse = Math.sin(y * 0.52 + 1.7) * 1.15 + Math.sin(y * 0.21 + 0.6) * 0.55;
  const fine = (hash(Math.round(y / STEP)) - 0.5) * 1.5;
  return envelope * (coarse + fine);
}

type Pt = [number, number];

function polygon(points: Pt[], width: number, rtl: boolean): string {
  const pts = points.map(([x, y]) => `${(rtl ? width - x : x).toFixed(2)}px ${y.toFixed(2)}px`);
  return `polygon(${pts.join(", ")})`;
}

function edgePoints(perf: number, tearY: number, shift: number): Pt[] {
  const pts: Pt[] = [];
  for (let y = 0; y < tearY; y += STEP) pts.push([perf + edgeOffset(y) + shift, y]);
  pts.push([perf, tearY]);
  return pts;
}

/** Main body: ragged edge down to the tear point, then the intact rest. */
export function bodyClip(width: number, height: number, tearY: number, rtl: boolean): string {
  const perf = width - 5;
  if (tearY <= 0) return polygon([[0, 0], [perf, 0], [width, 0], [width, height], [0, height]], width, rtl);
  return polygon(
    [[0, 0], ...edgePoints(perf, tearY, 0), [width, tearY], [width, height], [0, height]],
    width,
    rtl,
  );
}

/** Fibre rim on the body side: the same edge pushed a hair past the tear. */
export function bodyRimClip(width: number, height: number, tearY: number, rtl: boolean): string {
  const perf = width - 5;
  if (tearY <= 0) return "polygon(0px 0px, 0px 0px, 0px 0px)";
  return polygon(
    [[0, 0], ...edgePoints(perf, tearY, 0.85), [perf, height], [0, height]],
    width,
    rtl,
  );
}

/** The part of the stub still attached below the tear point. */
export function stubRestClip(width: number, height: number, tearY: number): string {
  return polygon([[0, tearY], [width, tearY], [width, height], [0, height]], width, false);
}

/** The loose flap above the tear point; it bends with the pull. */
export function flapClip(width: number, tearY: number, rtl: boolean, shift = 0): string {
  if (tearY <= 0) return "polygon(0px 0px, 0px 0px, 0px 0px)";
  return polygon([...edgePoints(5, tearY, shift), [width, tearY], [width, 0]], width, rtl);
}

/** Notch + perforation-hole mask for one paper piece. */
export function paperMask(perfFromStart: boolean): string {
  const at = perfFromStart ? "5px" : "calc(100% - 5px)";
  const hole = (pos: string, r: string) =>
    `radial-gradient(${r} at ${at} ${pos}, transparent calc(100% - 0.5px), black 100%)`;
  return `${hole("0px", "9px")}, ${hole("100%", "9px")}, ${hole("50%", "1.9px")}`;
}

export const MASK_SIZE = "auto, auto, 100% 10px";
export const MASK_REPEAT = "no-repeat, no-repeat, repeat-y";
