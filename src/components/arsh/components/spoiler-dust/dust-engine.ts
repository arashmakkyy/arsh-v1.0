import { boxesOf, buildField, colorToRgb, type GrainField } from "./field";
import { grainAlpha, grainPos, stepVeil } from "./physics";
import type { SpoilerEntry } from "./types";

/**
 * One canvas + one rAF loop draw every grain of dust for a SpoilerDust scope,
 * as tiny squares in eight alpha batches per spoiler. Layout is read on
 * resize / toggle, never per frame. The loop sleeps when nothing is hidden
 * or moving, when the scope is off screen, and when the tab is hidden.
 */

const WAVE_PX_PER_MS = 0.85;

export interface EngineOptions {
  density: number;
  speed: number;
  paused: boolean;
  reducedMotion: boolean;
}

export class DustEngine {
  private fields = new Map<number, GrainField>();
  private origins = new Map<number, { x: number; y: number }>();
  private raf = 0;
  private last = 0;
  private clock = 0; // drift/twinkle clock (freezes when paused)
  private pointer = { x: -9999, y: -9999, vx: 0, vy: 0, active: false };
  private frameCount = 0;
  private width = 0;
  private height = 0;
  private dpr = 1;
  visible = true;

  constructor(
    private root: HTMLElement,
    private canvas: HTMLCanvasElement,
    private ctx: CanvasRenderingContext2D,
    private opts: EngineOptions,
  ) {}

  setOptions(opts: EngineOptions) {
    const densityChanged = opts.density !== this.opts.density;
    this.opts = opts;
    if (densityChanged) this.rebuildAll();
    this.kick();
  }

  setOrigin(id: number, x: number, y: number) {
    this.origins.set(id, { x, y });
  }

  register(entry: SpoilerEntry) {
    this.fields.set(entry.id, buildField(this.root, entry, this.opts.density));
    this.kick();
  }

  unregister(id: number) {
    this.fields.delete(id);
    this.origins.delete(id);
  }

  resize() {
    const rect = this.root.getBoundingClientRect();
    this.width = rect.width;
    this.height = rect.height;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.max(1, Math.round(this.width * this.dpr));
    this.canvas.height = Math.max(1, Math.round(this.height * this.dpr));
    this.rebuildAll();
    this.kick();
  }

  private rebuildAll() {
    for (const field of this.fields.values()) {
      const fresh = buildField(this.root, field.entry, this.opts.density);
      fresh.veilAnim = field.veilAnim;
      this.fields.set(field.entry.id, fresh);
    }
  }

  /** Start the reveal (grains fly out) or hide (grains settle in) wave. */
  playToggle(id: number, revealed: boolean) {
    const f = this.fields.get(id);
    if (!f) return;
    f.entry.revealed = revealed;
    const box = boxesOf(this.root, f.entry)[0] ?? { x: 0, y: 0, w: 0, h: 0 };
    const origin = this.origins.get(id) ?? { x: box.x + box.w / 2, y: box.y + box.h / 2 };
    this.origins.delete(id);
    const instant = this.opts.reducedMotion;
    f.waveStart = performance.now();
    for (let i = 0; i < f.count; i++) {
      const dx = f.hx[i]! - origin.x;
      const dy = f.hy[i]! - origin.y;
      const dist = Math.hypot(dx, dy) || 1;
      f.delay[i] = instant ? 0 : dist / WAVE_PX_PER_MS;
      if (revealed) {
        f.state[i] = instant ? 2 : 1;
        f.fx[i] = f.hx[i]! + f.ox[i]!;
        f.fy[i] = f.hy[i]! + f.oy[i]!;
        const speed = 0.1 + Math.random() * 0.22;
        f.vx[i] = (dx / dist) * speed;
        f.vy[i] = (dy / dist) * speed - 0.02;
      } else {
        f.state[i] = instant ? 0 : 3;
        // Fresh dust starts a few px toward the tap point and slides home.
        f.ox[i] = (-dx / dist) * (3 + Math.random() * 5);
        f.oy[i] = (-dy / dist) * (3 + Math.random() * 5);
        f.vx[i] = 0;
        f.vy[i] = 0;
      }
    }
    // Words fade/unblur on the same wave timing.
    const rootRect = this.root.getBoundingClientRect();
    for (const word of f.entry.words) {
      const r = word.getBoundingClientRect();
      const d = Math.hypot(
        r.left - rootRect.left + r.width / 2 - origin.x,
        r.top - rootRect.top + r.height / 2 - origin.y,
      );
      const delay = instant ? 0 : d / WAVE_PX_PER_MS;
      word.style.transitionDelay = `${revealed ? delay : delay * 0.45}ms`;
      word.style.opacity = revealed ? "1" : "0";
      word.style.filter = revealed ? "blur(0px)" : "blur(4px)";
    }
    // Media veil opens/closes as a soft circle from the same point.
    if (f.entry.veil) {
      const diag = Math.hypot(box.w, box.h);
      f.veilAnim = instant
        ? null
        : {
            start: f.waveStart,
            from: revealed ? 0 : diag,
            to: revealed ? diag : 0,
            cx: origin.x - box.x,
            cy: origin.y - box.y,
          };
      if (instant) this.setVeil(f, revealed);
      else f.entry.veil.style.opacity = "1";
    }
    this.kick();
  }

  private setVeil(f: GrainField, open: boolean) {
    const veil = f.entry.veil;
    if (!veil) return;
    veil.style.opacity = open ? "0" : "1";
    veil.style.maskImage = "";
    veil.style.webkitMaskImage = "";
  }

  pointerMove(x: number, y: number) {
    const p = this.pointer;
    p.vx = Math.max(-14, Math.min(14, x - p.x));
    p.vy = Math.max(-14, Math.min(14, y - p.y));
    p.x = x;
    p.y = y;
    p.active = true;
    this.kick();
  }

  pointerLeave() {
    this.pointer.active = false;
    this.pointer.x = this.pointer.y = -9999;
    this.kick();
  }

  private needsFrame(): boolean {
    if (!this.visible || document.hidden) return false;
    for (const f of this.fields.values()) {
      if (f.veilAnim) return true;
      for (let i = 0; i < f.count; i++) {
        if (f.state[i]! === 1 || f.state[i]! === 3) return true;
        if (f.state[i]! === 0 && (!this.opts.paused || this.pointer.active)) return true;
        if (Math.abs(f.ox[i]!) > 0.05 || Math.abs(f.oy[i]!) > 0.05) return true;
      }
    }
    return false;
  }

  kick() {
    if (!this.raf) {
      this.last = performance.now();
      this.raf = requestAnimationFrame(this.frame);
    }
  }

  destroy() {
    cancelAnimationFrame(this.raf);
    this.raf = 0;
  }

  private frame = (now: number) => {
    this.raf = 0;
    const dt = Math.min(50, now - this.last || 16);
    this.last = now;
    if (!this.opts.paused && !this.opts.reducedMotion) {
      this.clock += dt * this.opts.speed;
    }
    this.draw(now, dt);
    if (this.needsFrame()) this.kick();
  };

  private draw(now: number, dt: number) {
    const { ctx, dpr } = this;
    // Resample grain colors periodically so theme changes always land.
    if (++this.frameCount % 45 === 0) {
      for (const f of this.fields.values()) {
        f.color = colorToRgb(
          getComputedStyle(f.entry.media ? (f.entry.veil ?? f.entry.el) : f.entry.el).color,
        );
      }
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, this.width, this.height);
    for (const f of this.fields.values()) {
      if (stepVeil(f, now)) this.setVeil(f, f.entry.revealed);
      for (let batch = 0; batch < 8; batch++) {
        let started = false;
        for (let i = 0; i < f.count; i++) {
          const a = grainAlpha(f, i, now, dt, batch === 0, this.clock, this.opts.reducedMotion, this.pointer);
          if (a <= 0.01 || Math.min(7, Math.floor(a * 8)) !== batch) continue;
          if (!started) {
            ctx.fillStyle = `rgba(${f.color},${((batch + 0.5) / 8).toFixed(3)})`;
            ctx.beginPath();
            started = true;
          }
          const [x, y] = grainPos(f, i, this.clock, this.opts.reducedMotion);
          ctx.rect(x, y, f.size[i]!, f.size[i]!);
        }
        if (started) ctx.fill();
      }
    }
  }

}
