import { useCallback, useEffect, useRef } from "react";

interface Body { x: number; y: number; vx: number; vy: number; s: number }
const RADIUS = 230;

/**
 * Spring field: each logo is a body repelled from the pointer within
 * ~230px (faster pointer movement pushes up to twice as hard) and pulled
 * home with a small overshoot. Only inner transforms are written, straight
 * to the DOM; the loop stops once every body settles.
 */
export function useField(count: number, reduced: boolean) {
  const inners = useRef<Array<HTMLElement | null>>([]);
  const cells = useRef<Array<HTMLElement | null>>([]);
  const bodies = useRef<Body[]>([]);
  const pointer = useRef({ x: -9999, y: -9999, boost: 1, active: false, lastT: 0, lastX: 0, lastY: 0 });
  const raf = useRef(0);
  const running = useRef(false);

  if (bodies.current.length !== count)
    bodies.current = Array.from({ length: count }, () => ({ x: 0, y: 0, vx: 0, vy: 0, s: 1 }));

  const step = useCallback(() => {
    const dt = 1 / 60;
    let awake = pointer.current.active;
    bodies.current.forEach((b, i) => {
      const cell = cells.current[i];
      const inner = inners.current[i];
      if (!cell || !inner) return;
      let ax = -110 * b.x - 13 * b.vx;
      let ay = -110 * b.y - 13 * b.vy;
      let targetS = 1;
      if (pointer.current.active) {
        const r = cell.getBoundingClientRect();
        const dx = r.x + r.width / 2 - pointer.current.x;
        const dy = r.y + r.height / 2 - pointer.current.y;
        const d = Math.hypot(dx, dy) || 1;
        if (d < RADIUS) {
          const fall = 1 - d / RADIUS;
          const force = fall * fall * 2600 * pointer.current.boost;
          ax += (dx / d) * force;
          ay += (dy / d) * force;
          targetS = d < 24 ? 1 : 1 - 0.1 * fall;
        }
      }
      b.vx += ax * dt; b.vy += ay * dt;
      b.x += b.vx * dt; b.y += b.vy * dt;
      b.s += (targetS - b.s) * 0.18;
      if (Math.abs(b.x) + Math.abs(b.y) + Math.abs(b.vx) + Math.abs(b.vy) > 0.4 || Math.abs(b.s - targetS) > 0.002)
        awake = true;
      inner.style.transform = `translate(${b.x.toFixed(2)}px, ${b.y.toFixed(2)}px) scale(${b.s.toFixed(4)})`;
    });
    if (awake) {
      raf.current = requestAnimationFrame(step);
    } else {
      running.current = false;
      bodies.current.forEach((b, i) => {
        b.x = b.y = b.vx = b.vy = 0; b.s = 1;
        const inner = inners.current[i];
        if (inner) inner.style.transform = "";
      });
    }
  }, []);

  const wake = useCallback(() => {
    if (reduced || running.current) return;
    running.current = true;
    raf.current = requestAnimationFrame(step);
  }, [reduced, step]);

  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const onPointerMove = useCallback((e: React.PointerEvent) => {
    const now = performance.now();
    const p = pointer.current;
    const dt = Math.max(now - p.lastT, 1);
    const speed = Math.hypot(e.clientX - p.lastX, e.clientY - p.lastY) / dt;
    p.boost = 1 + Math.min(speed / 1.6, 1);
    p.x = e.clientX; p.y = e.clientY; p.lastX = e.clientX; p.lastY = e.clientY;
    p.lastT = now; p.active = true;
    wake();
  }, [wake]);

  const onPointerLeave = useCallback(() => {
    pointer.current.active = false;
    wake();
  }, [wake]);

  /** Keyboard focus parts the field around the focused logo. */
  const focusAt = useCallback((index: number) => {
    const cell = cells.current[index];
    if (!cell || reduced) return;
    const r = cell.getBoundingClientRect();
    pointer.current.x = r.x + r.width / 2;
    pointer.current.y = r.y + r.height / 2;
    pointer.current.boost = 1;
    pointer.current.active = true;
    wake();
  }, [reduced, wake]);

  return { inners, cells, onPointerMove, onPointerLeave, focusAt };
}
