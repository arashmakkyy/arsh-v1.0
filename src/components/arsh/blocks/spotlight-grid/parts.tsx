import { useEffect, useRef, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ORBS } from "./data";
import { cn } from "./cn";
import { motionTokens, pickTransition } from "./motion";

/** Catmull-Rom smoothed path through evenly spaced y values. */
export function smoothPath(ys: number[], width: number): string {
  const step = width / (ys.length - 1);
  const pts = ys.map((y, i) => [i * step, y] as const);
  const first = pts[0] ?? [0, 0];
  let d = `M${first[0].toFixed(1)} ${first[1].toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)] ?? [0, 0];
    const p1 = pts[i] ?? [0, 0];
    const p2 = pts[i + 1] ?? p1;
    const p3 = pts[Math.min(pts.length - 1, i + 2)] ?? p2;
    const c1x = p1[0] + (p2[0] - p0[0]) / 6;
    const c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6;
    const c2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += ` C${c1x.toFixed(1)} ${c1y.toFixed(1)} ${c2x.toFixed(1)} ${c2y.toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return d;
}

export function Orb({ name, size, ring }: { name: string; size: number; ring?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className="block shrink-0 rounded-full"
      style={{
        width: size,
        height: size,
        background: ORBS[name],
        boxShadow: ring ? "0 0 0 2px var(--surface)" : undefined,
      }}
    />
  );
}

/** Rolling-digit number: each digit column springs to its value. */
export function Num({ value, className, leading = 1.4 }: { value: number; className?: string; leading?: number }) {
  const reduced = useReducedMotion();
  const text = value.toLocaleString("en-US");
  return (
    <span className={cn("inline-flex", className)}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className="inline-flex" dir="ltr">
        {text.split("").map((ch, i) =>
          /\d/.test(ch) ? (
            <span key={`${text.length}-${i}`} className="relative inline-block overflow-hidden" style={{ height: `${leading}em` }}>
              <span className="invisible">{ch}</span>
              <motion.span
                className="absolute inset-x-0 top-0 flex flex-col"
                initial={false}
                animate={{ y: `-${Number(ch) * leading}em` }}
                transition={pickTransition(reduced, motionTokens.spring.smooth)}
              >
                {Array.from({ length: 10 }, (_, d) => (
                  <span key={d} className="block" style={{ height: `${leading}em`, lineHeight: `${leading}em` }}>
                    {d}
                  </span>
                ))}
              </motion.span>
            </span>
          ) : (
            <span key={`${text.length}-${i}`}>{ch}</span>
          ),
        )}
      </span>
    </span>
  );
}

/** Crossfading label swap with a short blur, per the reference motion. */
export function Swap({ children, className, swapKey }: { children: ReactNode; className?: string; swapKey?: string }) {
  const reduced = useReducedMotion();
  const key = swapKey ?? (typeof children === "string" ? children : undefined);
  return (
    <span className={cn("relative inline-grid", className)}>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={key}
          className="block"
          initial={{ opacity: 0, filter: reduced ? "none" : "blur(4px)", y: reduced ? 0 : 2 }}
          animate={{ opacity: 1, filter: "none", y: 0 }}
          exit={{ opacity: 0, filter: reduced ? "none" : "blur(4px)", y: reduced ? 0 : -2 }}
          transition={pickTransition(reduced, { duration: 0.22, ease: motionTokens.ease.standard })}
        >
          {children}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

export function useInterval(active: boolean, ms: number, fn: () => void) {
  const ref = useRef(fn);
  ref.current = fn;
  useEffect(() => {
    if (!active) return;
    const id = setInterval(() => ref.current(), ms);
    return () => clearInterval(id);
  }, [active, ms]);
}
