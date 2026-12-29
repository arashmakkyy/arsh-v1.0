import { paintField } from "./paint";
/**
 * Dot field simulation + painter. Dot state lives in typed arrays; each dot
 * rides a damped spring toward its lens/ripple offset so the field wobbles
 * and settles instead of snapping. Resting dots batch into a few alpha
 * buckets, each drawn as a single path fill.
 */

export interface FieldOptions {
  gap: number;
  dotSize: number;
  radius: number;
  strength: number;
  ripple: boolean;
  fade: boolean;
  reduced: boolean;
}

export interface FieldColors {
  rest: [number, number, number];
  active: [number, number, number];
}

interface Ripple {
  x: number;
  y: number;
  start: number;
}

const RIPPLE_SPEED = 620; // px per second
const RIPPLE_LIFE = 1.5; // seconds
const MAX_RIPPLES = 6;
const SPRING_K = 130;
const SPRING_C = 13.5;

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

/** Lens displacement profile: peaks a third of the way out, 0 at rim. */
function lensProfile(t: number): number {
  if (t >= 1) return 0;
  if (t < 1 / 3) return Math.sin((t * 3 * Math.PI) / 2);
  return Math.cos(((t - 1 / 3) * 1.5 * Math.PI) / 2);
}

export class DotField {
  ctx: CanvasRenderingContext2D;
  w = 0;
  h = 0;
  baseX = new Float32Array(0);
  baseY = new Float32Array(0);
  edge = new Float32Array(0);
  ox = new Float32Array(0);
  oy = new Float32Array(0);
  private vx = new Float32Array(0);
  private vy = new Float32Array(0);
  count = 0;

  /** Smoothed lens position (trails the pointer) + fade envelope. */
  lensX = -9999;
  lensY = -9999;
  targetX = -9999;
  targetY = -9999;
  envelope = 0;
  lensOn = false;

  ripples: Ripple[] = [];
  private raf = 0;
  private last = 0;
  running = false;
  visible = true;

  constructor(
    private canvas: HTMLCanvasElement,
    public opts: FieldOptions,
    public colors: FieldColors,
  ) {
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("2d context unavailable");
    this.ctx = ctx;
  }

  resize(w: number, h: number) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.w = w;
    this.h = h;
    this.canvas.width = Math.max(1, Math.round(w * dpr));
    this.canvas.height = Math.max(1, Math.round(h * dpr));
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.build();
    this.draw(performance.now());
  }

  private build() {
    const { gap } = this.opts;
    const cols = Math.max(1, Math.floor(this.w / gap));
    const rows = Math.max(1, Math.floor(this.h / gap));
    const startX = (this.w - (cols - 1) * gap) / 2;
    const startY = (this.h - (rows - 1) * gap) / 2;
    this.count = cols * rows;
    this.baseX = new Float32Array(this.count);
    this.baseY = new Float32Array(this.count);
    this.edge = new Float32Array(this.count);
    this.ox = new Float32Array(this.count);
    this.oy = new Float32Array(this.count);
    this.vx = new Float32Array(this.count);
    this.vy = new Float32Array(this.count);
    let i = 0;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++, i++) {
        const x = startX + c * gap;
        const y = startY + r * gap;
        this.baseX[i] = x;
        this.baseY[i] = y;
        const d = Math.min(x, y, this.w - x, this.h - y);
        const f = clamp01(d / 84);
        this.edge[i] = this.opts.fade ? 0.1 + 0.72 * f * f : 0.82;
      }
    }
  }

  pointerTo(x: number, y: number) {
    if (!this.lensOn && this.envelope < 0.02) {
      this.lensX = x;
      this.lensY = y;
    }
    this.targetX = x;
    this.targetY = y;
    this.lensOn = true;
    this.kick();
  }

  pointerOff() {
    this.lensOn = false;
    this.kick();
  }

  addRipple(x: number, y: number) {
    if (!this.opts.ripple || this.opts.reduced) return;
    this.ripples.push({ x, y, start: performance.now() });
    if (this.ripples.length > MAX_RIPPLES) this.ripples.shift();
    this.kick();
  }

  kick() {
    if (this.running || !this.visible) return;
    this.running = true;
    this.last = performance.now();
    this.raf = requestAnimationFrame(this.frame);
  }

  stop() {
    cancelAnimationFrame(this.raf);
    this.running = false;
  }

  private frame = (now: number) => {
    const dt = Math.min(0.033, Math.max(0.001, (now - this.last) / 1000));
    this.last = now;
    const moving = this.step(now, dt);
    this.draw(now);
    if (moving && this.visible) {
      this.raf = requestAnimationFrame(this.frame);
    } else {
      this.running = false;
    }
  };

  /** Advance springs/envelope; returns true while anything still moves. */
  private step(now: number, dt: number): boolean {
    const { radius, strength, reduced } = this.opts;
    // Lens trails the pointer and fades in/out.
    const trail = 1 - Math.exp(-dt * 14);
    this.lensX += (this.targetX - this.lensX) * trail;
    this.lensY += (this.targetY - this.lensY) * trail;
    const envTarget = this.lensOn ? 1 : 0;
    this.envelope += (envTarget - this.envelope) * (1 - Math.exp(-dt * 7));
    if (Math.abs(envTarget - this.envelope) < 0.002) this.envelope = envTarget;

    this.ripples = this.ripples.filter(
      (r) => (now - r.start) / 1000 < RIPPLE_LIFE,
    );
    if (reduced) return this.envelope !== envTarget;

    let energy = 0;
    const env = this.envelope;
    for (let i = 0; i < this.count; i++) {
      let tx = 0;
      let ty = 0;
      const bx = this.baseX[i]!;
      const by = this.baseY[i]!;
      if (env > 0.001) {
        const dx = bx - this.lensX;
        const dy = by - this.lensY;
        const d = Math.hypot(dx, dy);
        if (d < radius && d > 0.01) {
          const push = strength * lensProfile(d / radius) * env;
          tx += (dx / d) * push;
          ty += (dy / d) * push;
        }
      }
      for (const r of this.ripples) {
        const age = (now - r.start) / 1000;
        const dx = bx - r.x;
        const dy = by - r.y;
        const d = Math.hypot(dx, dy);
        const band = (d - RIPPLE_SPEED * age) / 52;
        const amp = Math.exp(-band * band) * (1 - age / RIPPLE_LIFE);
        if (amp > 0.003 && d > 0.01) {
          const push = strength * 0.85 * amp;
          tx += (dx / d) * push;
          ty += (dy / d) * push;
        }
      }
      const ax = SPRING_K * (tx - this.ox[i]!) - SPRING_C * this.vx[i]!;
      const ay = SPRING_K * (ty - this.oy[i]!) - SPRING_C * this.vy[i]!;
      this.vx[i] = this.vx[i]! + ax * dt;
      this.vy[i] = this.vy[i]! + ay * dt;
      this.ox[i] = this.ox[i]! + this.vx[i]! * dt;
      this.oy[i] = this.oy[i]! + this.vy[i]! * dt;
      energy +=
        Math.abs(this.vx[i]!) + Math.abs(this.vy[i]!) +
        Math.abs(tx - this.ox[i]!) + Math.abs(ty - this.oy[i]!);
    }
    return (
      energy > 0.6 ||
      this.envelope !== envTarget ||
      this.ripples.length > 0 ||
      this.lensOn
    );
  }

  draw(now: number) {
    paintField(this, now);
  }
}
