import { useEffect, useRef } from "react";
import {
  SQUARE_TURN,
  strokePath,
  strokeTargets,
  type MorphLoaderStatus,
  type MorphLoaderVariant,
  type StrokeTarget,
} from "./shapes";

const FIELDS = ["x1", "y1", "x2", "y2", "bend", "width", "opacity"] as const;
type Field = (typeof FIELDS)[number];

interface StrokeState {
  pos: Record<Field, number>;
  vel: Record<Field, number>;
}

const STIFFNESS = 320;
const DAMPING = 30;
const RING_SPEED = 300; // degrees per second

function toState(target: StrokeTarget): StrokeState {
  const pos = {} as Record<Field, number>;
  const vel = {} as Record<Field, number>;
  for (const f of FIELDS) {
    pos[f] = target[f];
    vel[f] = 0;
  }
  return { pos, vel };
}

function spring(
  pos: number,
  vel: number,
  target: number,
  dt: number,
): [number, number] {
  const accel = STIFFNESS * (target - pos) - DAMPING * vel;
  const nextVel = vel + accel * dt;
  return [pos + nextVel * dt, nextVel];
}

/**
 * Drives the four stroke paths and the group rotation from one rAF loop.
 * Path data is written straight to the DOM; React never re-renders per frame.
 * The loop runs only while loading or while springs are still settling, and
 * pauses offscreen or in a hidden tab.
 */
export function useMorph(
  rootRef: React.RefObject<HTMLSpanElement | null>,
  variant: MorphLoaderVariant,
  status: MorphLoaderStatus,
  strokeWidth: number,
  reduced: boolean,
) {
  const configRef = useRef({ variant, status, strokeWidth, reduced });
  configRef.current = { variant, status, strokeWidth, reduced };
  const wakeRef = useRef<() => void>(() => {});

  useEffect(() => {
    wakeRef.current();
  }, [variant, status, strokeWidth, reduced]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const group = root.querySelector("g");
    const paths = [...root.querySelectorAll("path")];
    if (!group || paths.length !== 4) return;

    const cfg = () => configRef.current;
    let strokes = strokeTargets(
      cfg().variant,
      cfg().status,
      cfg().strokeWidth,
      0,
      cfg().reduced,
    ).map(toState);
    let rotation = 0;
    let rotationVel = 0;
    let squareTarget = 0;
    let clock = 0;
    let lastTurn = 0;
    let raf = 0;
    let last = performance.now();
    let visible = true;
    let running = false;

    const paint = () => {
      group.setAttribute(
        "style",
        `transform-origin:50% 50%;transform-box:view-box;transform:rotate(${rotation.toFixed(3)}deg)`,
      );
      strokes.forEach((s, i) => {
        const p = paths[i];
        if (!p) return;
        p.setAttribute("d", strokePath(s.pos));
        p.setAttribute("stroke-width", String(Math.max(0, s.pos.width)));
        p.style.opacity = String(Math.min(1, Math.max(0, s.pos.opacity)));
      });
    };

    const frame = (now: number) => {
      raf = 0;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const { variant: v, status: st, strokeWidth: sw, reduced: still } =
        cfg();
      if (!still && st === "loading") clock += dt;

      if (still) {
        strokes = strokeTargets(v, st, sw, 0, true).map(toState);
        rotation = 0;
        rotationVel = 0;
        squareTarget = 0;
        paint();
        running = false;
        return;
      }

      const targets = strokeTargets(v, st, sw, clock, false);
      let energy = 0;
      strokes.forEach((s, i) => {
        const target = targets[i];
        if (!target) return;
        for (const f of FIELDS) {
          const [pos, vel] = spring(s.pos[f], s.vel[f], target[f], dt);
          s.pos[f] = pos;
          s.vel[f] = vel;
          energy += Math.abs(target[f] - pos) + Math.abs(vel) * 0.01;
        }
      });

      if (st === "loading" && v === "ring") {
        rotation += RING_SPEED * dt;
        rotationVel = RING_SPEED;
        squareTarget = Math.ceil(rotation / 90) * 90;
        lastTurn = clock;
      } else if (st === "loading" && v === "square") {
        if (clock - lastTurn >= SQUARE_TURN) {
          lastTurn = clock;
          squareTarget =
            Math.max(squareTarget, Math.round(rotation / 90) * 90) + 90;
        }
        [rotation, rotationVel] = spring(
          rotation,
          rotationVel,
          squareTarget,
          dt,
        );
        energy += Math.abs(squareTarget - rotation) * 0.01;
      } else {
        const upright = Math.round(rotation / 360) * 360;
        squareTarget = upright;
        lastTurn = clock;
        [rotation, rotationVel] = spring(rotation, rotationVel, upright, dt);
        energy += Math.abs(upright - rotation) * 0.01 + Math.abs(rotationVel) * 0.001;
      }

      paint();
      const settled = st !== "loading" && energy < 0.02;
      if (visible && !document.hidden && !settled) {
        raf = requestAnimationFrame(frame);
      } else {
        running = false;
      }
    };

    const wake = () => {
      if (running || !visible) return;
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };
    wakeRef.current = wake;

    const io = new IntersectionObserver(
      (entries) => {
        visible = entries.some((e) => e.isIntersecting);
        if (visible) wake();
      },
      { threshold: 0.05 },
    );
    io.observe(root);
    const onVisibility = () => {
      if (!document.hidden) wake();
    };
    document.addEventListener("visibilitychange", onVisibility);
    paint();
    wake();

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      wakeRef.current = () => {};
    };
  }, [rootRef]);
}
