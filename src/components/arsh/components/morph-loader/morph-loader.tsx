import { useRef, type CSSProperties } from "react";
import { useReducedMotion } from "motion/react";
import { strokePath, strokeTargets } from "./shapes";
import { useMorph } from "./use-morph";
import type { MorphLoaderStatus, MorphLoaderVariant } from "./shapes";

export type { MorphLoaderStatus, MorphLoaderVariant };

export interface MorphLoaderProps {
  /** Loading shape. Changing it while loading morphs the strokes into the new shape. */
  variant?: MorphLoaderVariant;
  /** success folds the strokes into a check, error into a cross, loading gathers them back. */
  status?: MorphLoaderStatus;
  /** Rendered size in px. The drawing uses a 24 unit grid. */
  size?: number;
  /** Stroke thickness in grid units for ring, square, check, and cross. */
  strokeWidth?: number;
  /** Colors the check with --success and the cross with --danger. Off keeps currentColor. */
  tone?: boolean;
  /** Announced while loading. */
  label?: string;
  /** Announced on success. */
  successLabel?: string;
  /** Announced on error. */
  errorLabel?: string;
  /** Drops the status role and text, for loaders inside a control that announces its own state. */
  decorative?: boolean;
  className?: string;
  style?: CSSProperties;
}

/**
 * A tiny loader drawn from four strokes that morph between dots, bars, ring,
 * and square shapes, then into a check or a cross when status changes.
 * It inherits currentColor, so it sits inside buttons and text as-is.
 */
export function MorphLoader({
  variant = "dots",
  status = "loading",
  size = 24,
  strokeWidth = 2.5,
  tone = true,
  label = "Loading",
  successLabel = "Done",
  errorLabel = "Failed",
  decorative = false,
  className,
  style,
}: MorphLoaderProps) {
  const rootRef = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotion() ?? false;
  useMorph(rootRef, variant, status, strokeWidth, reduced);

  const initial = strokeTargets(variant, status, strokeWidth, 0, reduced);
  const announcement =
    status === "success"
      ? successLabel
      : status === "error"
        ? errorLabel
        : label;
  const color =
    tone && status === "success"
      ? "var(--success)"
      : tone && status === "error"
        ? "var(--danger)"
        : undefined;

  return (
    <span
      ref={rootRef}
      role={decorative ? undefined : "status"}
      className={`relative inline-block shrink-0 align-middle transition-[color] duration-300 ${className ?? ""}`}
      style={{ width: size, height: size, color, ...style }}
    >
      <svg
        viewBox="0 0 24 24"
        width={size}
        height={size}
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        aria-hidden="true"
        focusable="false"
        className="block"
      >
        <g
          style={{
            transformOrigin: "50% 50%",
            transformBox: "view-box",
          }}
        >
          {initial.map((s, i) => (
            <path
              key={i}
              d={strokePath(s)}
              strokeWidth={s.width}
              style={{ opacity: s.opacity }}
            />
          ))}
        </g>
      </svg>
      {decorative ? null : <span className="sr-only">{announcement}</span>}
    </span>
  );
}
