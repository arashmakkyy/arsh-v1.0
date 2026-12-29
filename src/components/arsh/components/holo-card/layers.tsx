"use client";

import {
  motion,
  useMotionTemplate,
  useTransform,
  type MotionValue,
} from "motion/react";
import { useEffect, useState } from "react";

const FOIL =
  "repeating-linear-gradient(118deg," +
  "oklch(from var(--tone-orchid) 0.8 0.05 calc(h + 18))," +
  "oklch(from var(--tone-amber) 0.86 0.045 calc(h + 2)) 7%," +
  "oklch(from var(--tone-green) 0.88 0.045 calc(h - 12)) 14%," +
  "oklch(from var(--tone-sky) 0.84 0.045 calc(h - 20)) 21%," +
  "oklch(from var(--tone-violet) 0.8 0.05 h) 28%," +
  "oklch(from var(--tone-orchid) 0.8 0.05 calc(h + 18)) 35%)";

const GLITTER = (() => {
  let seed = 7;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  let dots = "";
  for (let i = 0; i < 46; i++) {
    const cx = (rand() * 120).toFixed(1);
    const cy = (rand() * 120).toFixed(1);
    const r = (0.45 + rand() * 0.55).toFixed(2);
    dots += `<circle cx='${cx}' cy='${cy}' r='${r}'/>`;
  }
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='120' height='120'><g fill='white'>${dots}</g></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
})();

export function useReducedTransparency() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-transparency: reduce)");
    const update = () => setReduced(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  return reduced;
}

export interface LayersProps {
  active: MotionValue<number>;
  lightX: MotionValue<number>;
  lightY: MotionValue<number>;
  driftX: MotionValue<number>;
  driftY: MotionValue<number>;
  hue: MotionValue<number>;
  foilPos: MotionValue<string>;
  intensity: number;
  glitter: boolean;
  plain: boolean;
}

export function Layers(p: LayersProps) {
  const foilOpacity = useTransform(p.active, (a) => p.intensity * (0.084 + a * 0.156));
  const glitterOpacity = useTransform(p.active, (a) => p.intensity * (0.19 + a * 0.36));
  const glareOpacity = useTransform(p.active, (a) => p.intensity * (0.35 + a * 0.65));
  const foilFilter = useMotionTemplate`hue-rotate(${p.hue}deg)`;
  const glareBg = useMotionTemplate`radial-gradient(circle at ${p.lightX}% ${p.lightY}%, oklch(from var(--neutral-0) l c h / 0.36) 0px, oklch(from var(--neutral-0) l c h / 0.1) 32%, oklch(0% 0 0 / 0.14) 100%)`;
  if (p.plain) return null;
  return (
    <>
      <motion.span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 mix-blend-color-dodge"
        style={{
          backgroundImage: FOIL,
          backgroundSize: "300% 300%",
          backgroundPosition: p.foilPos,
          opacity: foilOpacity,
          filter: foilFilter,
        }}
      />
      {p.glitter ? (
        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute -inset-6 mix-blend-overlay"
          style={{ backgroundImage: GLITTER, opacity: glitterOpacity, x: p.driftX, y: p.driftY }}
        />
      ) : null}
      <motion.span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 mix-blend-overlay"
        style={{ backgroundImage: glareBg, opacity: glareOpacity }}
      />
    </>
  );
}

