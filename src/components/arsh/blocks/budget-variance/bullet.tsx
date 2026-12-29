import { useEffect, useRef } from "react";
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "motion/react";

const SPRING = { type: "spring", stiffness: 170, damping: 26, mass: 1 } as const;

export function AnimatedText({
  value,
  format,
  className,
}: {
  value: number;
  format: (value: number) => string;
  className?: string;
}) {
  const reduced = useReducedMotion();
  const mv = useMotionValue(value);
  const text = useTransform(mv, (v) => format(v));
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      mv.set(value);
      return;
    }
    if (reduced) {
      mv.set(value);
      return;
    }
    const controls = animate(mv, value, SPRING);
    return () => controls.stop();
  }, [value, reduced, mv]);
  return (
    <motion.span aria-hidden="true" className={className}>
      {text}
    </motion.span>
  );
}

const BAND_BG = [
  "bg-[color-mix(in_oklab,var(--foreground)_6%,transparent)]",
  "bg-[color-mix(in_oklab,var(--foreground)_11%,transparent)]",
  "bg-[color-mix(in_oklab,var(--foreground)_17%,transparent)]",
];
const BAR_BG =
  "bg-accent dark:bg-[oklch(from_var(--accent)_calc(max(l,min(l+0.1,0.68)))_c_h)]";
const OVER_BG =
  "bg-[oklch(from_var(--danger)_l_calc(c*1.15)_calc(h+15))]";

export function Bullet({
  ratio,
  scale,
  ranges,
  size,
}: {
  ratio: number;
  scale: number;
  ranges: [number, number];
  size: "total" | "department" | "line";
}) {
  const reduced = useReducedMotion();
  const target = Math.min(Math.max(ratio, 0), scale) / scale;
  const mv = useMotionValue(target);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      mv.set(target);
      return;
    }
    if (reduced) {
      mv.set(target);
      return;
    }
    const controls = animate(mv, target, SPRING);
    return () => controls.stop();
  }, [target, reduced, mv]);

  const tick = 1 / scale;
  const edges = [0, ranges[0] / scale, ranges[1] / scale, 1];
  const bandH = size === "total" ? "h-[18px]" : size === "department" ? "h-[14px]" : "h-[8px]";
  const barH = size === "total" ? "h-[8px]" : size === "department" ? "h-[6px]" : "h-[4px]";
  const tickH = size === "total" ? "h-[24px]" : size === "department" ? "h-[20px]" : "h-[12px]";
  const barTop = size === "total" ? "top-[5px]" : size === "department" ? "top-[4px]" : "top-[2px]";
  const tickTop = size === "line" ? "top-[-2px]" : "top-[-3px]";

  return (
    <span aria-hidden="true" className={`relative block w-full ${bandH}`}>
      {BAND_BG.map((bg, i) => (
        <span
          key={bg}
          className={`absolute inset-y-0 ${bg} ${i === 2 ? "rounded-e-[3px]" : ""}`}
          style={{
            insetInlineStart: `${(edges[i] ?? 0) * 100}%`,
            width: `${((edges[i + 1] ?? 1) - (edges[i] ?? 0)) * 100}%`,
          }}
        />
      ))}
      <motion.span
        className={`absolute w-full origin-[left] rtl:origin-[right] ${barTop} ${barH} ${BAR_BG}`}
        style={{ scaleX: mv }}
      />
      <span
        className="absolute inset-y-0 overflow-hidden"
        style={{ insetInlineStart: `${tick * 100}%`, width: `${(1 - tick) * 100}%` }}
      >
        <motion.span
          className={`absolute origin-[left] rtl:origin-[right] ${barTop} ${barH} ${OVER_BG}`}
          style={{
            scaleX: mv,
            width: `${100 / (1 - tick)}%`,
            insetInlineStart: `${(-tick / (1 - tick)) * 100}%`,
          }}
        />
      </span>
      <span
        className={`absolute w-[2px] rounded-[1px] bg-foreground ${tickTop} ${tickH}`}
        style={{ insetInlineStart: `calc(${tick * 100}% - 1px)` }}
      />
    </span>
  );
}

