import { useEffect, useRef } from "react";

export interface OrbitEngineOptions {
  count: number;
  /** Index parked at the focus spot, or -1. */
  selected: number;
  /** Category of the selected logo turns toward the detail side. */
  category: string | null;
  categories: (string | undefined)[];
  /** True while pointer or focus is inside, a category is picked, or paused. */
  resting: boolean;
  speed: number;
  reduced: boolean;
  /** Focus angle in radians: 0 parks at the inline end, PI/2 at the bottom. */
  focusAngle: number;
  rtl: boolean;
}

const TAU = Math.PI * 2;
export const INNER_COUNT = 5;

export function ringOf(index: number, count: number): 0 | 1 {
  return count > INNER_COUNT && index >= INNER_COUNT ? 1 : 0;
}

function baseAngle(index: number, count: number): number {
  const ring = ringOf(index, count);
  const inRing = ring === 0 ? Math.min(count, INNER_COUNT) : count - INNER_COUNT;
  const slot = ring === 0 ? index : index - INNER_COUNT;
  // Inner ring starts at the top, outer ring offset by half a step.
  return -Math.PI / 2 + (slot / inRing) * TAU + (ring === 1 ? Math.PI / inRing : 0);
}

function shortestDelta(from: number, to: number): number {
  let d = (to - from) % TAU;
  if (d > Math.PI) d -= TAU;
  if (d < -Math.PI) d += TAU;
  return d;
}

/**
 * One rAF loop writes chip translations and the connector line. React never
 * renders per frame; the loop sleeps once every spring is at rest.
 */
export function useOrbit(options: OrbitEngineOptions) {
  const stageRef = useRef<HTMLDivElement>(null);
  const chipRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const lineRef = useRef<SVGLineElement>(null);
  const opts = useRef(options);
  opts.current = options;
  const wakeRef = useRef<(() => void) | null>(null);
  const { selected, category, resting, speed, reduced, focusAngle, rtl, count } = options;
  useEffect(() => { wakeRef.current?.(); },
    [selected, category, resting, speed, reduced, focusAngle, rtl, count]);
  const state = useRef({
    angle: [0, 0] as [number, number],
    velocity: [0, 0] as [number, number],
    turn: [1, 1] as [number, number],
    size: 480,
    raf: 0,
    last: 0,
    running: false,
    visible: true,
  });

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const s = state.current;

    const layout = () => {
      const o = opts.current;
      const size = s.size;
      const center = size / 2;
      const chip = size >= 420 ? 54 : 44;
      const radii: [number, number] = [size * 0.2506, size * 0.4396];
      const dir = o.rtl ? -1 : 1;
      for (let i = 0; i < o.count; i++) {
        const el = chipRefs.current[i];
        if (!el) continue;
        const ring = ringOf(i, o.count);
        const a = baseAngle(i, o.count) + s.angle[ring];
        const x = center + Math.cos(a) * radii[ring] * dir - chip / 2;
        const y = center + Math.sin(a) * radii[ring] - chip / 2;
        el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
      }
      const line = lineRef.current;
      if (line) {
        if (o.selected >= 0) {
          const ring = ringOf(o.selected, o.count);
          const a = baseAngle(o.selected, o.count) + s.angle[ring];
          // Line coordinates live in the 480-unit viewBox, not stage pixels.
          const unit = 480 / size;
          const disc = (size >= 420 ? 81 : 66) * unit;
          const from = disc / 2 + 6 * unit;
          const to = radii[ring] * unit - (chip * unit) / 2 - 6 * unit;
          line.setAttribute("x1", String(240 + Math.cos(a) * from * dir));
          line.setAttribute("y1", String(240 + Math.sin(a) * from));
          line.setAttribute("x2", String(240 + Math.cos(a) * to * dir));
          line.setAttribute("y2", String(240 + Math.sin(a) * to));
          line.style.opacity = "1";
        } else {
          line.style.opacity = "0";
        }
      }
    };

    const step = (now: number) => {
      const o = opts.current;
      const dt = Math.min(0.05, s.last ? (now - s.last) / 1000 : 0.016);
      s.last = now;
      let moving = false;

      for (const ring of [0, 1] as const) {
        // Where this ring wants to be, if anywhere.
        let target: number | null = null;
        if (o.selected >= 0 && ringOf(o.selected, o.count) === ring) {
          target = s.angle[ring] + shortestDelta(baseAngle(o.selected, o.count) + s.angle[ring], o.focusAngle);
        } else if (o.selected >= 0 && ring === 0) {
          // Inner ring steps aside so the connector stays clear.
          target = s.angle[ring] + shortestDelta(baseAngle(0, o.count) + s.angle[ring], o.focusAngle + Math.PI / 2.6);
        } else if (o.category) {
          const first = o.categories.findIndex((c, i) => c === o.category && ringOf(i, o.count) === ring);
          if (first >= 0) {
            target = s.angle[ring] + shortestDelta(baseAngle(first, o.count) + s.angle[ring], o.focusAngle);
          }
        }

        if (o.reduced) {
          if (target !== null) s.angle[ring] = target;
          s.velocity[ring] = 0;
          s.turn[ring] = 0;
          continue;
        }

        if (target !== null) {
          // Critically damped spring with a touch of overshoot.
          const stiffness = 42;
          const damping = 2 * Math.sqrt(stiffness) * 0.92;
          const accel = stiffness * (target - s.angle[ring]) - damping * s.velocity[ring];
          s.velocity[ring] += accel * dt;
          s.angle[ring] += s.velocity[ring] * dt;
          if (Math.abs(target - s.angle[ring]) > 0.0004 || Math.abs(s.velocity[ring]) > 0.0004) moving = true;
          else { s.angle[ring] = target; s.velocity[ring] = 0; }
          s.turn[ring] = 0;
        } else {
          const want = o.resting || o.speed === 0 ? 0 : 1;
          s.turn[ring] += (want - s.turn[ring]) * Math.min(1, dt * 2.6);
          if (Math.abs(want - s.turn[ring]) > 0.002) moving = true;
          const period = ring === 0 ? 64 : 88;
          s.velocity[ring] = (TAU / period) * o.speed * s.turn[ring];
          s.angle[ring] += s.velocity[ring] * dt;
          if (s.turn[ring] > 0.002) moving = true;
        }
      }

      layout();
      if (moving && s.visible && !document.hidden) {
        s.raf = requestAnimationFrame(step);
      } else {
        s.running = false;
        s.last = 0;
      }
    };

    const wake = () => {
      if (!s.running && s.visible) {
        s.running = true;
        s.last = 0;
        s.raf = requestAnimationFrame(step);
      }
    };

    const resize = new ResizeObserver(() => {
      s.size = stage.clientWidth || 480;
      layout();
      wake();
    });
    resize.observe(stage);
    const intersect = new IntersectionObserver(([entry]) => {
      s.visible = entry?.isIntersecting ?? true;
      if (s.visible) wake();
    });
    intersect.observe(stage);
    const onVisibility = () => { if (!document.hidden) wake(); };
    document.addEventListener("visibilitychange", onVisibility);
    wakeRef.current = wake;
    wake();

    return () => {
      cancelAnimationFrame(s.raf);
      s.running = false;
      resize.disconnect();
      intersect.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      wakeRef.current = null;
    };
  }, []);

  return { stageRef, chipRefs, lineRef };
}
