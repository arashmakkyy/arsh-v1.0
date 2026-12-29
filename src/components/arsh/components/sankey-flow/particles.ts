import { BAR, point, seriesColor, type Layout, type LinkGeom } from "./layout";

interface Particle {
  link: LinkGeom;
  t: number;
  frac: number;
  speed: number;
  alpha: number;
}

export interface ParticleScene {
  layout: Layout;
  rtl: boolean;
  /** Link keys carrying the traced share; null when idle. */
  traced: Set<string> | null;
  hueIndex: number;
}

const resolve = (el: HTMLElement, color: string): string => {
  const probe = document.createElement("span");
  probe.style.color = color;
  probe.style.display = "none";
  (el.parentElement ?? document.body).appendChild(probe);
  const resolved = getComputedStyle(probe).color;
  probe.remove();
  return resolved;
};

/** Fine dots drifting along each ribbon at one constant speed. */
export class ParticleEngine {
  private particles: Particle[] = [];
  private scene: ParticleScene | null = null;
  private raf = 0;
  private last = 0;
  private running = false;
  private colors = new Map<string, string>();
  private foreground = "";

  constructor(private canvas: HTMLCanvasElement) {}

  setScene(scene: ParticleScene) {
    const prev = this.scene;
    this.scene = scene;
    const sameLinks =
      prev &&
      prev.layout.links.length === scene.layout.links.length &&
      prev.layout.links.every((l, i) => l.key === scene.layout.links[i]!.key);
    if (!sameLinks) {
      this.particles = [];
      for (const link of scene.layout.links) {
        const count = Math.max(3, Math.min(34, Math.round(link.value / 130)));
        const length = Math.abs(link.tMain - link.sMain) + Math.abs(link.t0 - link.s0);
        for (let i = 0; i < count; i++) {
          this.particles.push({
            link,
            t: Math.random(),
            frac: 0.06 + Math.random() * 0.88,
            speed: 52 / Math.max(60, length),
            alpha: 0.35 + Math.random() * 0.5,
          });
        }
      }
    } else {
      // Keep drifting through a morph: adopt the new geometry.
      const byKey = new Map(scene.layout.links.map((l) => [l.key, l]));
      for (const p of this.particles) p.link = byKey.get(p.link.key) ?? p.link;
    }
    this.colors.clear();
    this.foreground = resolve(this.canvas, "var(--foreground)");
    this.draw(0);
  }

  start() {
    if (this.running) return;
    this.running = true;
    this.last = performance.now();
    const tick = (now: number) => {
      if (!this.running) return;
      const dt = Math.min(0.05, (now - this.last) / 1000);
      this.last = now;
      this.draw(dt);
      this.raf = requestAnimationFrame(tick);
    };
    this.raf = requestAnimationFrame(tick);
  }

  stop() {
    this.running = false;
    cancelAnimationFrame(this.raf);
  }

  clear() {
    const ctx = this.canvas.getContext("2d");
    ctx?.clearRect(0, 0, this.canvas.width, this.canvas.height);
  }

  private colorFor(link: LinkGeom): { color: string; alpha: number } {
    const { layout, traced, hueIndex } = this.scene!;
    const source = layout.byId.get(link.source)!;
    if (traced) {
      if (traced.has(link.key)) {
        return { color: this.cached(seriesColor(hueIndex)), alpha: 0.75 };
      }
      return { color: this.foreground, alpha: 0.1 };
    }
    if (source.column === 0) {
      return { color: this.cached(seriesColor(source.index)), alpha: 0.32 };
    }
    return { color: this.foreground, alpha: 0.38 };
  }

  private cached(color: string): string {
    let hit = this.colors.get(color);
    if (!hit) {
      hit = resolve(this.canvas, color);
      this.colors.set(color, hit);
    }
    return hit;
  }

  private draw(dt: number) {
    const scene = this.scene;
    const ctx = this.canvas.getContext("2d");
    if (!scene || !ctx) return;
    const { layout, rtl } = scene;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.round(layout.width * dpr);
    const h = Math.round(layout.height * dpr);
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, layout.width, layout.height);
    for (const p of this.particles) {
      p.t += p.speed * dt;
      if (p.t > 1) {
        p.t -= 1;
        p.frac = 0.06 + Math.random() * 0.88;
      }
      const { link } = p;
      const m0 = link.sMain + BAR;
      const m1 = link.tMain;
      const mid = (m0 + m1) / 2;
      const c0 = link.s0 + p.frac * link.thick;
      const c1 = link.t0 + p.frac * link.thick;
      const t = p.t;
      const u = 1 - t;
      const main =
        u * u * u * m0 + 3 * u * u * t * mid + 3 * u * t * t * mid + t * t * t * m1;
      const cross =
        u * u * u * c0 + 3 * u * u * t * c0 + 3 * u * t * t * c1 + t * t * t * c1;
      const [x, y] = point(layout, rtl, main, cross);
      const { color, alpha } = this.colorFor(link);
      ctx.globalAlpha = alpha * p.alpha * Math.min(1, Math.min(t, 1 - t) * 14 + 0.15);
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(x, y, 1.25, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
}
