import { boundaryAt, type LayerTarget } from "./funnel-math";

/** Critically-damped-ish spring integrator for scalar channels. */
export class Spring {
  value: number;
  velocity = 0;
  target: number;
  constructor(value: number) {
    this.value = value;
    this.target = value;
  }
  step(dt: number, stiffness = 170, damping = 27): boolean {
    const accel = stiffness * (this.target - this.value) - damping * this.velocity;
    this.velocity += accel * dt;
    this.value += this.velocity * dt;
    if (Math.abs(this.target - this.value) < 0.01 && Math.abs(this.velocity) < 0.05) {
      this.value = this.target;
      this.velocity = 0;
      return false;
    }
    return true;
  }
  snap() {
    this.value = this.target;
    this.velocity = 0;
  }
}

export interface LayerState {
  start: Spring[];
  end: Spring[];
  mix: Spring;
  opacity: Spring;
}

export function makeLayerState(target: LayerTarget, fromCenter = false): LayerState {
  const mk = (values: number[]) =>
    values.map((v) => {
      const spring = new Spring(fromCenter ? 0 : v);
      spring.target = v;
      return spring;
    });
  const mix = new Spring(target.mix);
  const opacity = new Spring(fromCenter ? target.opacity : target.opacity);
  return { start: mk(target.start), end: mk(target.end), mix, opacity };
}

export function retargetLayer(state: LayerState, target: LayerTarget) {
  target.start.forEach((v, i) => {
    if (state.start[i]) state.start[i].target = v;
  });
  target.end.forEach((v, i) => {
    if (state.end[i]) state.end[i].target = v;
  });
  state.mix.target = target.mix;
  state.opacity.target = target.opacity;
}

export function stepLayer(state: LayerState, dt: number): boolean {
  let moving = false;
  for (const spring of [...state.start, ...state.end]) {
    if (spring.step(dt)) moving = true;
  }
  if (state.mix.step(dt, 120, 22)) moving = true;
  if (state.opacity.step(dt, 120, 22)) moving = true;
  return moving;
}

export const layerValues = (springs: Spring[]) => springs.map((s) => s.value);

interface Dot {
  pos: number; // along flow axis
  frac: number; // 0..1 across the band thickness
  speed: number;
  exit: number; // boundary index where it leaves, or Infinity
  fall: number; // fall distance once leaving
  fallVel: number;
  alpha: number;
  size: number;
  wobble: number;
}

export interface FlowField {
  dots: Dot[];
  spawnAcc: number;
  seeded: boolean;
}

export const makeFlow = (): FlowField => ({ dots: [], spawnAcc: 0, seeded: false });

const TARGET_DOTS = 64;

function pickExit(shown: number[]): number {
  const first = shown[0] ?? 0;
  if (first <= 0) return Infinity;
  let roll = Math.random();
  for (let i = 0; i < shown.length - 1; i++) {
    const drop = Math.max(0, ((shown[i] ?? 0) - (shown[i + 1] ?? 0)) / first);
    if (roll < drop) return i;
    roll -= drop;
  }
  return Infinity;
}

export interface FlowGeometry {
  length: number;
  step: number;
  center: number;
  vertical: boolean;
  /** Total band boundary offsets per stage (start/end), current animated. */
  bandStart: number[];
  bandEnd: number[];
  shown: number[];
  grow: number;
}

/** Advance and draw the streaming dots. Returns true while any dot lives. */
export function drawFlow(
  ctx: CanvasRenderingContext2D,
  field: FlowField,
  geo: FlowGeometry,
  dt: number,
  ink: string,
  time: number,
): boolean {
  const { length, step, center, vertical, bandStart, bandEnd, shown, grow } = geo;
  if (!field.seeded && length > 0) {
    field.seeded = true;
    for (let i = 0; i < TARGET_DOTS; i++) {
      const pos = Math.random() * length;
      let exit = pickExit(shown);
      if (exit !== Infinity && pos > (exit + 1) * step) exit = Infinity;
      field.dots.push({
        pos,
        frac: 0.06 + Math.random() * 0.88,
        speed: 52 + Math.random() * 40,
        exit,
        fall: 0,
        fallVel: 0,
        alpha: 0.62,
        size: 1.2 + Math.random() * 0.9,
        wobble: Math.random() * Math.PI * 2,
      });
    }
  }
  field.spawnAcc += dt * (TARGET_DOTS / 4.5);
  while (field.spawnAcc >= 1 && field.dots.length < TARGET_DOTS + 14) {
    field.spawnAcc -= 1;
    field.dots.push({
      pos: -6 - Math.random() * 30,
      frac: 0.06 + Math.random() * 0.88,
      speed: 52 + Math.random() * 40,
      exit: pickExit(shown),
      fall: 0,
      fallVel: 0,
      alpha: 0,
      size: 1.2 + Math.random() * 0.9,
      wobble: Math.random() * Math.PI * 2,
    });
  }
  const transHalf = Math.min(30, step * 0.42);
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.fillStyle = ink;
  field.dots = field.dots.filter((dot) => {
    dot.pos += dot.speed * dt;
    const stage = Math.floor(dot.pos / step);
    const leaving = dot.exit !== Infinity && stage > dot.exit;
    if (leaving) {
      dot.fallVel += 260 * dt;
      dot.fall += dot.fallVel * dt;
      dot.alpha = Math.max(0, dot.alpha - dt * 1.6);
    } else {
      dot.alpha = Math.min(0.62, dot.alpha + dt * 1.8);
    }
    if (dot.pos > length + 8 || (leaving && dot.alpha <= 0)) return false;
    const clamped = Math.min(Math.max(dot.pos, 0), length);
    const a = boundaryAt(bandStart, clamped, step, transHalf);
    const b = boundaryAt(bandEnd, clamped, step, transHalf);
    const wob = Math.sin(time * 1.7 + dot.wobble) * 1.6;
    const cross = center + (a + (b - a) * dot.frac) * grow + wob + dot.fall;
    const x = vertical ? cross : dot.pos;
    const y = vertical ? dot.pos : cross;
    ctx.globalAlpha = dot.alpha;
    ctx.beginPath();
    ctx.arc(x, y, dot.size, 0, Math.PI * 2);
    ctx.fill();
    return true;
  });
  ctx.globalAlpha = 1;
  return field.dots.length > 0;
}

export interface Anim {
  layers: LayerState[];
  shown: Spring[];
  grow: Spring;
  column: Spring;
  columnOpacity: Spring;
  tipX: Spring;
  tipY: Spring;
  tipOpacity: Spring;
  flow: ReturnType<typeof makeFlow>;
  raf: number;
  last: number;
  visible: boolean;
  grown: boolean;
}

export const makeAnim = (): Anim => ({
  layers: [],
  shown: [],
  grow: new Spring(0),
  column: new Spring(0),
  columnOpacity: new Spring(0),
  tipX: new Spring(0),
  tipY: new Spring(0),
  tipOpacity: new Spring(0),
  flow: makeFlow(),
  raf: 0,
  last: 0,
  visible: false,
  grown: false,
});

