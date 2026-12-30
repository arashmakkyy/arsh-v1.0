import { useEffect, useState, type RefObject } from "react";
import { motion, useReducedMotion } from "motion/react";

/**
 * Soft drifting mesh gradient tinted from the page accent.
 * Pale and low in chroma in light mode, deep and calm in dark mode.
 * Falls back to a calm blue violet when the accent is neutral.
 */

function parseOklch(value: string): { l: number; c: number; h: number } | null {
  const m = /oklch\(\s*([\d.]+)%?\s+([\d.]+)\s+([\d.]+)/.exec(value);
  if (!m) return null;
  const l = Number(m[1]) > 1 ? Number(m[1]) / 100 : Number(m[1]);
  return { l, c: Number(m[2]), h: Number(m[3]) };
}

export function useMeshPalette(
  ref: RefObject<HTMLElement | null>,
  hueProp?: number,
): { dark: boolean; hue: number } {
  const [state, setState] = useState({ dark: false, hue: hueProp ?? 265 });
  useEffect(() => {
    const read = () => {
      const el = ref.current;
      if (!el) return;
      const cs = getComputedStyle(el);
      const bg = parseOklch(cs.getPropertyValue("--background"));
      const accent = parseOklch(cs.getPropertyValue("--accent"));
      const dark = bg ? bg.l < 0.5 : false;
      const hue =
        hueProp ?? (accent && accent.c > 0.03 ? accent.h : 265);
      setState((prev) =>
        prev.dark === dark && prev.hue === hue ? prev : { dark, hue },
      );
    };
    read();
    const observer = new MutationObserver(read);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "data-theme", "data-accent", "style"],
    });
    if (document.body) {
      observer.observe(document.body, {
        attributes: true,
        attributeFilter: ["class", "data-theme", "data-accent", "style"],
      });
    }
    return () => observer.disconnect();
  }, [ref, hueProp]);
  return state;
}

const GRAIN =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)' opacity='0.5'/%3E%3C/svg%3E\")";

export function MeshBackground({
  dark,
  hue,
}: {
  dark: boolean;
  hue: number;
}) {
  const reduced = useReducedMotion() ?? false;
  const c = (l: number, chroma: number, offset: number) =>
    `oklch(${l}% ${chroma} ${(hue + offset + 360) % 360})`;
  const background = dark
    ? [
        `radial-gradient(85% 75% at 6% -8%, ${c(30, 0.046, 0)} 0%, transparent 80%)`,
        `radial-gradient(80% 70% at 96% -6%, ${c(28, 0.042, 42)} 0%, transparent 78%)`,
        `radial-gradient(100% 100% at -10% 96%, ${c(26.5, 0.04, 150)} 0%, transparent 82%)`,
        `radial-gradient(92% 92% at 104% 100%, ${c(29.5, 0.047, -30)} 0%, transparent 80%)`,
        `radial-gradient(70% 55% at 50% 0%, ${c(22, 0.024, 18)} 0%, transparent 80%)`,
        c(19.5, 0.014, 0),
      ].join(", ")
    : [
        `radial-gradient(85% 75% at 6% -8%, ${c(92.5, 0.042, 0)} 0%, transparent 80%)`,
        `radial-gradient(80% 70% at 96% -6%, ${c(93, 0.04, 42)} 0%, transparent 78%)`,
        `radial-gradient(100% 100% at -10% 96%, ${c(93.5, 0.042, 150)} 0%, transparent 82%)`,
        `radial-gradient(92% 92% at 104% 100%, ${c(92, 0.048, -30)} 0%, transparent 80%)`,
        `radial-gradient(70% 55% at 50% 0%, ${c(96.5, 0.016, 18)} 0%, transparent 80%)`,
        c(98.6, 0.006, 0),
      ].join(", ");
  return (
    <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
      <motion.div
        className="absolute -inset-[12%]"
        style={{ background }}
        animate={
          reduced
            ? undefined
            : { x: ["-1.6%", "1.6%", "-1.6%"], y: ["-1%", "1.2%", "-1%"] }
        }
        transition={{ duration: 28, repeat: Infinity, ease: "easeInOut" }}
      />
      <div
        className="absolute inset-0 opacity-[0.05] mix-blend-overlay"
        style={{ backgroundImage: GRAIN }}
      />
    </div>
  );
}
