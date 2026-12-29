import type { CSSProperties } from "react";
import { useReducedMotion } from "motion/react";
import {
  BASE_OPACITY,
  GRID,
  resolveVariant,
  type DotMatrixVariant,
  type DotMatrixVariantAlias,
} from "./patterns";
import { useDotMatrix, type DotMatrixState } from "./use-dot-matrix";

export type { DotMatrixState, DotMatrixVariant, DotMatrixVariantAlias };

export interface DotMatrixLoaderProps {
  /** Pattern the dots play while loading, and the order they fill in once progress arrives. */
  variant?: DotMatrixVariant | DotMatrixVariantAlias;
  /** "success" draws a check in dots, "error" a cross with a short shake. */
  state?: DotMatrixState;
  /** Progress from 0 to 1; leave undefined while the amount of work is unknown. */
  progress?: number;
  /** Rendered width and height in px. Dots scale with it; 32 to 96 reads best. */
  size?: number;
  /** Any CSS color for the dots while loading. Defaults to the accent. */
  accent?: string;
  /** Accessible name of the progress bar while loading. */
  label?: string;
  /** Announced politely, and the accessible name, on success. */
  successLabel?: string;
  /** Announced politely, and the accessible name, on error. */
  errorLabel?: string;
  /** Hides the loader from assistive technology. */
  decorative?: boolean;
  className?: string;
  style?: CSSProperties;
}

const DOTS = Array.from({ length: GRID * GRID }, (_, i) => ({
  cx: 5 + (i % GRID) * 10,
  cy: 5 + Math.floor(i / GRID) * 10,
}));

/**
 * A 5 by 5 dot grid that plays a pattern while the amount of work is
 * unknown, fills in the pattern's own order as progress arrives and
 * resolves into a check or cross drawn in dots.
 */
export function DotMatrixLoader({
  variant = "wave",
  state = "loading",
  progress,
  size = 48,
  accent,
  label = "Loading",
  successLabel = "Done",
  errorLabel = "Failed",
  decorative = false,
  className,
  style,
}: DotMatrixLoaderProps) {
  const reduced = useReducedMotion() ?? false;
  const resolved = resolveVariant(variant);
  const { rootRef, svgRef } = useDotMatrix({ variant: resolved, state, progress, reduced });

  const resolvedState = state !== "loading";
  const name = state === "success" ? successLabel : state === "error" ? errorLabel : label;
  const colorClass =
    state === "success"
      ? "text-[var(--dot-matrix-success,oklch(from_var(--success)_calc(min(l+0.02,0.62))_calc(min(c*1.375,0.165))_150))]"
      : state === "error"
        ? "text-[var(--dot-matrix-error,oklch(from_var(--danger)_calc(min(l+0.01,0.66))_calc(min(c*1.17,0.21))_25))]"
        : "text-[var(--dot-matrix-accent,var(--accent))] dark:text-[oklch(from_var(--dot-matrix-accent,var(--accent))_calc(max(l,min(l+0.08,0.63)))_c_h)]";
  const rootStyle = {
    width: size,
    height: size,
    ...(accent ? { "--dot-matrix-accent": accent } : {}),
    ...style,
  } as CSSProperties;

  return (
    <span
      ref={rootRef}
      className={`relative inline-grid flex-none place-items-center ${className ?? ""}`}
      style={rootStyle}
      aria-hidden={decorative || undefined}
    >
      <svg
        ref={svgRef}
        viewBox="0 0 50 50"
        width={size}
        height={size}
        fill="currentColor"
        className={`transition-[color] duration-300 ${colorClass}`}
        role={decorative ? undefined : resolvedState ? "img" : "progressbar"}
        aria-label={decorative ? undefined : name}
        aria-valuemin={!decorative && !resolvedState && progress !== undefined ? 0 : undefined}
        aria-valuemax={!decorative && !resolvedState && progress !== undefined ? 100 : undefined}
        aria-valuenow={
          !decorative && !resolvedState && progress !== undefined
            ? Math.round(Math.min(1, Math.max(0, progress)) * 100)
            : undefined
        }
        focusable="false"
      >
        {DOTS.map((d, i) => (
          <circle key={i} cx={d.cx} cy={d.cy} r={3.1} fillOpacity={BASE_OPACITY} />
        ))}
      </svg>
      {!decorative && resolvedState && (
        <span role="status" className="sr-only">
          {name}
        </span>
      )}
    </span>
  );
}
