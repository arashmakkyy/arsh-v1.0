import { useEffect } from "react";
import { motion, useAnimationControls, useReducedMotion } from "motion/react";

/**
 * Seven light beams fanning from a horizon point behind the product window.
 * Geometry is in container-query width / svh units so the fan scales with
 * the section; colors swap from a dawn palette (light) to a night aurora
 * (dark) through the `--beam` custom property.
 */
interface Beam {
  left: number; // cqw from center
  width: number; // cqw
  height: number; // svh
  angle: number; // resting rotation, degrees
  duration: number;
  delay: number;
  light: string;
  dark: string;
  strength: number; // peak opacity scale; the center violet beam sits softer
}

const BEAMS: readonly Beam[] = [
  { left: -34, width: 12, height: 64, angle: -34, duration: 19, delay: -4, light: "oklch(0.83 0.11 25)", dark: "oklch(0.7 0.13 200)", strength: 0.9 },
  { left: -22, width: 7, height: 80, angle: -21, duration: 23, delay: -11, light: "oklch(0.86 0.1 65)", dark: "oklch(0.72 0.15 162)", strength: 0.9 },
  { left: -9, width: 10, height: 92, angle: -10, duration: 29, delay: -6, light: "oklch(0.86 0.09 85)", dark: "oklch(0.74 0.11 222)", strength: 0.9 },
  { left: 3, width: 14, height: 100, angle: 1, duration: 17, delay: -2, light: "oklch(0.8 0.1 305)", dark: "oklch(0.6 0.19 288)", strength: 0.66 },
  { left: 14, width: 6, height: 84, angle: 14, duration: 25, delay: -17, light: "oklch(0.86 0.1 65)", dark: "oklch(0.72 0.15 162)", strength: 0.9 },
  { left: 24, width: 9, height: 76, angle: 27, duration: 27, delay: -15, light: "oklch(0.86 0.09 85)", dark: "oklch(0.74 0.11 222)", strength: 0.9 },
  { left: 35, width: 13, height: 62, angle: 34, duration: 21, delay: -8, light: "oklch(0.82 0.08 245)", dark: "oklch(0.62 0.16 320)", strength: 0.9 },
];

function BeamSpan({ beam, paused }: { beam: Beam; paused: boolean }) {
  const reduced = useReducedMotion();
  const controls = useAnimationControls();
  useEffect(() => {
    if (reduced) {
      controls.set({ rotate: beam.angle, opacity: 0.52 * beam.strength });
      return;
    }
    if (paused) {
      controls.stop();
      return;
    }
    void controls.start({
      rotate: [beam.angle - 2.6, beam.angle + 2.6, beam.angle - 2.6],
      opacity: [0.42 * beam.strength, 0.6 * beam.strength, 0.42 * beam.strength],
      transition: { duration: beam.duration, delay: beam.delay, repeat: Infinity, ease: "easeInOut" },
    });
  }, [beam, controls, paused, reduced]);
  return (
    <motion.span
      aria-hidden
      className="absolute bottom-0 block [--beam:var(--beam-light)] dark:[--beam:var(--beam-dark)]"
      style={
        {
          left: `${beam.left}cqw`,
          width: `${beam.width}cqw`,
          height: `${beam.height}svh`,
          transformOrigin: "50% 100%",
          "--beam-light": beam.light,
          "--beam-dark": beam.dark,
          backgroundImage:
            "linear-gradient(0deg, transparent 0, var(--beam) 8%, color-mix(in oklab, var(--beam) 55%, transparent) 34%, color-mix(in oklab, var(--beam) 16%, transparent) 70%, transparent 100%)",
          maskImage: "linear-gradient(90deg, transparent, black 37%, black 63%, transparent)",
          WebkitMaskImage: "linear-gradient(90deg, transparent, black 37%, black 63%, transparent)",
        } as React.CSSProperties
      }
      initial={{ rotate: beam.angle, opacity: 0.52 * beam.strength }}
      animate={controls}
    />
  );
}

export function Aurora({ paused }: { paused: boolean }) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      aria-hidden
      className="pointer-events-none absolute top-14 start-1/2 h-0 w-0"
      initial={reduced ? { opacity: 1 } : { opacity: 0, scaleY: 0.55 }}
      animate={{ opacity: 1, scaleY: 1 }}
      transition={{ duration: reduced ? 0 : 1.4, ease: [0.16, 1, 0.3, 1] }}
      style={{ transformOrigin: "50% 0" }}
    >
      <span className="absolute start-1/2 block h-[280px] w-[110cqw] -translate-x-1/2 rounded-[50%] rtl:translate-x-1/2 bg-[radial-gradient(closest-side,oklch(0.9_0.09_55/0.9),transparent)] dark:bg-[radial-gradient(closest-side,oklch(0.62_0.12_215/0.55),transparent)]" style={{ top: -140 }} />
      {BEAMS.map((beam, i) => (
        <BeamSpan key={i} beam={beam} paused={paused} />
      ))}
    </motion.div>
  );
}

/** Rim light that catches the top edge of the glass frame and drifts slowly. */
export function RimLight({ paused }: { paused: boolean }) {
  const reduced = useReducedMotion();
  return (
    <motion.span
      aria-hidden
      className="pointer-events-none absolute -top-[60px] start-[20%] block h-[120px] w-[60%] rounded-[50%] bg-[radial-gradient(closest-side,oklch(0.92_0.09_60/0.8),transparent)] dark:bg-[radial-gradient(closest-side,oklch(0.74_0.12_200/0.55),transparent)]"
      animate={reduced || paused ? undefined : { x: ["-4%", "4%", "-4%"] }}
      transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
    />
  );
}
