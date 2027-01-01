import { useEffect, useRef } from "react";
import type { FlightSpec } from "./types";

const CHIP = 44;

function cubic(p0: number, p1: number, p2: number, p3: number, t: number) {
  const u = 1 - t;
  return u * u * u * p0 + 3 * u * u * t * p1 + 3 * u * t * t * p2 + t * t * t * p3;
}

/** One flying copy: lifts off the source, arcs, drops into the bag. */
export function Flight({
  spec,
  onCatch,
  onDone,
}: {
  spec: FlightSpec;
  onCatch: (quantity: number) => void;
  onDone: (id: number) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const callbacks = useRef({ onCatch, onDone });
  callbacks.current = { onCatch, onDone };

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const { from, to, quantity, sourceEl } = spec;
    const x0 = from.x + from.w / 2;
    const y0 = from.y + from.h / 2;
    const dist = Math.hypot(to.x - x0, to.y - y0);
    const duration = Math.min(860, Math.max(580, 520 + dist * 0.42));
    const lift = Math.max(80, Math.min(150, dist * 0.3));
    const hang = Math.max(60, Math.min(110, dist * 0.2));
    const dir = Math.sign(to.x - x0) || 1;
    let raf = 0;
    let caught = false;
    const start = performance.now();

    if (sourceEl) {
      sourceEl.style.transition = "scale 220ms cubic-bezier(0.22,1,0.36,1)";
      sourceEl.style.scale = "0.985";
      window.setTimeout(() => {
        sourceEl.style.scale = "";
        window.setTimeout(() => (sourceEl.style.transition = ""), 240);
      }, 240);
    }

    const frame = (now: number) => {
      const raw = Math.min(1, (now - start) / duration);
      // Gentle ease: quick lift, soft drop into the bag.
      const t = raw < 0.5 ? 2 * raw * raw : 1 - Math.pow(-2 * raw + 2, 2) / 2;
      const cx = cubic(x0, x0, to.x, to.x, t);
      const cy = cubic(y0, y0 - lift, to.y - hang, to.y, t);
      const shrink = 1 - Math.pow(1 - t, 2.4); // shrinks faster early
      const w = from.w + (CHIP - from.w) * shrink;
      const h = from.h + (CHIP - from.h) * shrink;
      const liftScale = raw < 0.14 ? 1 + 0.045 * (raw / 0.14) : 1.045 - 0.045 * Math.min(1, (raw - 0.14) / 0.3);
      const radius = from.radius + (13 - from.radius) * shrink;
      const tilt = dir * 6 * Math.sin(Math.PI * Math.min(1, t * 1.15));
      const shadow = Math.sin(Math.PI * Math.min(1, raw * 1.1));
      el.style.width = `${w}px`;
      el.style.height = `${h}px`;
      el.style.borderRadius = `${radius}px`;
      el.style.transform = `translate(${cx - w / 2}px, ${cy - h / 2}px) rotate(${tilt}deg) scale(${liftScale})`;
      el.style.filter = `drop-shadow(0 ${10 + 14 * shadow}px ${16 + 18 * shadow}px rgb(0 0 0 / ${0.14 + 0.14 * shadow}))`;
      el.style.opacity = raw > 0.96 ? `${1 - (raw - 0.96) / 0.04}` : "1";
      if (!caught && raw >= 0.93) {
        caught = true;
        callbacks.current.onCatch(quantity);
      }
      if (raw < 1) raf = requestAnimationFrame(frame);
      else callbacks.current.onDone(spec.id);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [spec.id]);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none fixed overflow-hidden will-change-transform"
      style={{
        left: 0,
        top: 0,
        width: spec.from.w,
        height: spec.from.h,
        borderRadius: spec.from.radius,
        transform: `translate(${spec.from.x}px, ${spec.from.y}px)`,
      }}
    >
      <img src={spec.image} alt="" draggable={false} className="h-full w-full object-cover" />
    </div>
  );
}
