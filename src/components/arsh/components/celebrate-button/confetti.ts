/**
 * Confetti burst engine for the celebrate button.
 *
 * Pieces leave from points sampled on the button's rounded outline, moving
 * outward and up, then fall under light gravity with air drag and a sideways
 * flutter. Ribbons and squares tumble by squashing one axis with the flip
 * angle; circles stay round. Every piece fades before it lands, and the
 * canvas only runs while pieces are alive.
 */

export interface BurstBox {
  /** Button width in CSS pixels. */
  width: number;
  /** Button height in CSS pixels. */
  height: number;
  /** Button corner radius in CSS pixels. */
  radius: number;
}

/** Canvas reach around the button, in CSS pixels. */
export const BURST_REACH = { side: 150, top: 190, bottom: 110 } as const;

/** Hard cap on simultaneously live pieces. */
const MAX_PIECES = 180;

type Shape = "ribbon" | "square" | "circle";

interface Piece {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  shape: Shape;
  color: string;
  angle: number;
  spin: number;
  flip: number;
  flipSpeed: number;
  flutterPhase: number;
  flutterRate: number;
  age: number;
  life: number;
}

export interface ConfettiEngine {
  burst: (box: BurstBox, colors: string[], count: number) => void;
  stop: () => void;
  liveCount: () => number;
}

const rand = (min: number, max: number) => min + Math.random() * (max - min);

/** Sample a point and outward normal on a rounded-rect outline. */
function outlinePoint(box: BurstBox): { x: number; y: number; nx: number; ny: number } {
  const { width: w, height: h, radius: r } = box;
  const straightX = Math.max(0, w - 2 * r);
  const straightY = Math.max(0, h - 2 * r);
  const arc = (Math.PI / 2) * r;
  const perimeter = 2 * straightX + 2 * straightY + 4 * arc;
  let d = Math.random() * perimeter;

  const segments: Array<() => { x: number; y: number; nx: number; ny: number }> = [
    // Top edge, left to right.
    () => ({ x: r + d, y: 0, nx: 0, ny: -1 }),
    // Top-end corner.
    () => corner(w - r, r, -Math.PI / 2 + d / r),
    // End edge, top to bottom.
    () => ({ x: w, y: r + d, nx: 1, ny: 0 }),
    // Bottom-end corner.
    () => corner(w - r, h - r, d / r),
    // Bottom edge, right to left.
    () => ({ x: w - r - d, y: h, nx: 0, ny: 1 }),
    // Bottom-start corner.
    () => corner(r, h - r, Math.PI / 2 + d / r),
    // Start edge, bottom to top.
    () => ({ x: 0, y: h - r - d, nx: -1, ny: 0 }),
    // Top-start corner.
    () => corner(r, r, Math.PI + d / r),
  ];
  const lengths = [straightX, arc, straightY, arc, straightX, arc, straightY, arc];

  function corner(cx: number, cy: number, a: number) {
    return { x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r, nx: Math.cos(a), ny: Math.sin(a) };
  }

  for (let i = 0; i < segments.length; i += 1) {
    const len = lengths[i] ?? 0;
    if (d <= len || i === segments.length - 1) return segments[i]!();
    d -= len;
  }
  return { x: w / 2, y: 0, nx: 0, ny: -1 };
}

function pickColor(colors: string[]): string {
  // Mostly the leading tones; the supporting colours stay a minority.
  const roll = Math.random();
  const weights = [0.34, 0.26, 0.18, 0.14, 0.08];
  let acc = 0;
  for (let i = 0; i < colors.length; i += 1) {
    acc += weights[i] ?? 0.08;
    if (roll <= acc) return colors[i]!;
  }
  return colors[colors.length - 1]!;
}

export function createConfetti(canvas: HTMLCanvasElement): ConfettiEngine {
  const ctx = canvas.getContext("2d");
  let pieces: Piece[] = [];
  let raf = 0;
  let last = 0;
  let box: BurstBox = { width: 0, height: 0, radius: 14 };

  function resize() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = box.width + BURST_REACH.side * 2;
    const h = box.height + BURST_REACH.top + BURST_REACH.bottom;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function frame(now: number) {
    if (!ctx) return;
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016);
    last = now;
    const w = box.width + BURST_REACH.side * 2;
    const h = box.height + BURST_REACH.top + BURST_REACH.bottom;
    ctx.clearRect(0, 0, w, h);

    pieces = pieces.filter((p) => p.age < p.life);
    for (const p of pieces) {
      p.age += dt;
      const drag = Math.exp(-1.6 * dt);
      p.vx *= drag;
      p.vy = p.vy * drag + 540 * dt;
      p.x += (p.vx + Math.sin(p.flutterPhase + p.age * p.flutterRate) * 26) * dt;
      p.y += p.vy * dt;
      p.angle += p.spin * dt;
      p.flip += p.flipSpeed * dt;

      const fadeStart = p.life * 0.62;
      const alpha = p.age <= fadeStart ? 1 : Math.max(0, 1 - (p.age - fadeStart) / (p.life - fadeStart));
      ctx.save();
      ctx.translate(BURST_REACH.side + p.x, BURST_REACH.top + p.y);
      ctx.rotate(p.angle);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      const squash = Math.max(0.12, Math.abs(Math.cos(p.flip)));
      if (p.shape === "circle") {
        ctx.beginPath();
        ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.shape === "ribbon") {
        ctx.fillRect(-p.size / 2, (-p.size * 0.28 * squash) / 2, p.size, p.size * 0.28 * squash);
      } else {
        ctx.fillRect((-p.size * squash) / 2, -p.size / 2, p.size * squash, p.size);
      }
      ctx.restore();
    }

    if (pieces.length > 0) {
      raf = requestAnimationFrame(frame);
    } else {
      raf = 0;
      last = 0;
      ctx.clearRect(0, 0, w, h);
    }
  }

  return {
    burst(nextBox, colors, count) {
      if (!ctx || colors.length === 0) return;
      box = nextBox;
      resize();
      const room = Math.max(0, MAX_PIECES - pieces.length);
      const n = Math.min(count, room);
      for (let i = 0; i < n; i += 1) {
        const origin = outlinePoint(box);
        const speed = rand(140, 390);
        const shape: Shape = Math.random() < 0.42 ? "ribbon" : Math.random() < 0.55 ? "square" : "circle";
        pieces.push({
          x: origin.x,
          y: origin.y,
          vx: origin.nx * speed + rand(-36, 36),
          vy: origin.ny * speed - rand(120, 290),
          size: shape === "ribbon" ? rand(8, 13) : shape === "square" ? rand(5.5, 8) : rand(5, 7.5),
          shape,
          color: pickColor(colors),
          angle: rand(0, Math.PI * 2),
          spin: rand(-7, 7),
          flip: rand(0, Math.PI * 2),
          flipSpeed: rand(5, 13) * (Math.random() < 0.5 ? -1 : 1),
          flutterPhase: rand(0, Math.PI * 2),
          flutterRate: rand(6, 12),
          age: 0,
          life: rand(1.3, 1.95),
        });
      }
      if (!raf) {
        last = 0;
        raf = requestAnimationFrame(frame);
      }
    },
    stop() {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      pieces = [];
      last = 0;
    },
    liveCount: () => pieces.length,
  };
}

/**
 * Default confetti palette resolved from the theme at burst time: the accent
 * in three tones, a sunny yellow, and a little ink.
 */
export function resolveThemeColors(el: Element): string[] {
  const cs = getComputedStyle(el);
  const rawAccent = cs.getPropertyValue("--accent").trim();
  // Accent presets keep their light lightness in dark; lift it like the
  // button fill so pieces read against a dark background.
  const dark = el.closest('.dark, [data-theme="dark"]') !== null;
  const accent = dark
    ? `oklch(from ${rawAccent} calc(max(l, min(l + 0.08, 0.63))) c h)`
    : rawAccent;
  const amber = cs.getPropertyValue("--tone-amber").trim();
  const ink = cs.getPropertyValue("--foreground").trim();
  return [
    accent,
    `color-mix(in oklab, ${accent} 62%, white)`,
    `color-mix(in oklab, ${accent} 34%, white)`,
    `oklch(from ${amber} 0.83 0.16 h)`,
    ink,
  ];
}
