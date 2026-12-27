"use client";

import type { CSSProperties } from "react";
import { motion, useTransform } from "motion/react";
import styles from "./color-picker.classes";
import { cn } from "./cn";
import { clamp, stepFor, useFollow, usePad } from "./color-picker-helpers";
import type { SliderProps } from "./color-picker-helpers";

export function Slider({ label, value, valueText, max, unit, onChange, className, style, reduced, fill, onActive, active }: SliderProps) {
  const x = useFollow(value / max, reduced, active);
  const left = useTransform(x, v => `${v * 100}%`);
  const pad = usePad(fx => onChange(fx * max), onActive);
  return <div className={cn(styles.slider, className)} style={style} {...pad}>
    <motion.div className={styles.sliderThumb} role="slider" tabIndex={0} aria-label={label} aria-valuemin={0} aria-valuemax={max} aria-valuenow={Math.round(value)} aria-valuetext={valueText}
      style={{ left, "--thumb-fill": fill } as unknown as CSSProperties} data-active={active || undefined}
      onKeyDown={event => {
        if (event.key === "Home" || event.key === "End") { event.preventDefault(); onChange(event.key === "Home" ? 0 : max); return; }
        const step = stepFor(event, "x");
        if (!step) return;
        event.preventDefault();
        onChange(clamp(value + step[0] * unit, 0, max));
      }} />
  </div>;
}

export function Chip({ color, className }: { color: string; className?: string }) {
  return <span className={cn(styles.chip, className ?? "")}><span style={{ background: color }} /></span>;
}

export let swatchCount = 0;

export const newId = () => `swatch-${Date.now().toString(36)}-${swatchCount++}`;
