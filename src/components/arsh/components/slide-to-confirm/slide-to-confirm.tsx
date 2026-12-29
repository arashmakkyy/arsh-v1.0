"use client";

import { useId, type CSSProperties } from "react";
import { useReducedMotion } from "motion/react";
import { useSlide } from "./use-slide";

export interface SlideToConfirmProps {
  label?: string;
  confirmedLabel?: string;
  pendingLabel?: string;
  errorLabel?: string;
  onConfirm?: () => void | Promise<unknown>;
  threshold?: number;
  resetAfter?: number;
  hint?: boolean;
  disabled?: boolean;
  accent?: string;
  className?: string;
  style?: CSSProperties;
}

/**
 * Slide-to-confirm control: the thumb pulls a liquid fill behind it,
 * the track swells around the press, and past the threshold the track
 * draws into the thumb while the chevron morphs into a check.
 */
export function SlideToConfirm({
  label = "Slide to pay",
  confirmedLabel = "Paid",
  pendingLabel = "Processing",
  errorLabel = "Payment failed, slide to retry",
  onConfirm,
  threshold = 0.9,
  resetAfter,
  hint = true,
  disabled = false,
  accent,
  className,
  style,
}: SlideToConfirmProps) {
  const reduced = useReducedMotion();
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const slide = useSlide({
    confirmedLabel, pendingLabel, errorLabel, onConfirm,
    threshold, resetAfter, hint, disabled, reduced,
  });
  const { phase, width, height, busy, announcement, rootRef, refs } = slide;
  const fill = accent
    ?? "light-dark(var(--accent), oklch(from var(--accent) max(l, min(l + 0.08, 0.63)) c h))";
  const ink = `light-dark(${fill}, var(--control-glyph))`;
  const shownLabel = phase === "error" ? errorLabel : label;
  const statusLabel = phase === "pending" ? pendingLabel : confirmedLabel;
  const fontSize = width >= 360 ? 15 : 13;
  const setRef = (key: string) => (node: SVGElement | null) => {
    refs.current[key] = node;
  };
  const labelText = (onFill: boolean) => (
    <text
      textAnchor="middle"
      dominantBaseline="central"
      className={`font-sans font-medium ${onFill ? "" : "fill-secondary"}`}
      style={{
        fontSize, unicodeBidi: "plaintext",
        fill: onFill
          ? "var(--control-thumb)"
          : phase === "error"
            ? "var(--danger)"
            : undefined,
      }}
    >
      {shownLabel}
    </text>
  );

  return (
    <div
      ref={rootRef}
      role="slider"
      tabIndex={disabled ? -1 : 0}
      aria-label={shownLabel}
      aria-describedby={`${uid}-hint`}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={0}
      aria-valuetext="0%"
      aria-disabled={disabled || busy || undefined}
      onPointerDown={slide.onPointerDown}
      onPointerMove={slide.onPointerMove}
      onPointerUp={slide.endDrag}
      onPointerCancel={slide.endDrag}
      onKeyDown={slide.onKeyDown}
      onKeyUp={slide.onKeyUp}
      className={`relative w-full touch-pan-y select-none outline-none focus-visible:[&_svg]:drop-shadow-[0_0_0_3px_var(--accent-subtle)] ${disabled ? "opacity-50" : "cursor-grab active:cursor-grabbing"} ${className ?? ""}`}
      style={{ height, ...style }}
    >
      <svg
        aria-hidden="true"
        width={width || undefined}
        height={height + 16}
        viewBox={width ? `0 0 ${width} ${height + 16}` : undefined}
        className="absolute start-0 top-[-8px] overflow-visible"
      >
        <defs>
          <clipPath id={`${uid}-fill-clip`}>
            <path ref={setRef("clipPath")} d="" />
          </clipPath>
          <clipPath id={`${uid}-track-clip`}>
            <path ref={setRef("trackClip")} d="" />
          </clipPath>
          <filter id={`${uid}-shadow`} x="-50%" y="-50%" width="200%" height="200%">
            <feDropShadow dx="0" dy="1" stdDeviation="1.5" floodOpacity="0.14" />
            <feDropShadow dx="0" dy="3" stdDeviation="5" floodOpacity="0.08" />
          </filter>
        </defs>
        <path ref={setRef("track")} d="" fill="var(--surface-muted)" stroke="var(--border)" />
        <path
          ref={setRef("inset")} d="" fill="none" strokeWidth="3"
          className="stroke-black/5 dark:stroke-black/25"
          clipPath={`url(#${uid}-track-clip)`}
        />
        <g ref={setRef("label")} opacity="0.97">{labelText(false)}</g>
        <path ref={setRef("fill")} d="" style={{ fill }} />
        <g clipPath={`url(#${uid}-fill-clip)`}>
          <g ref={setRef("labelOnFill")} opacity="0.97">{labelText(true)}</g>
        </g>
        <path ref={setRef("success")} d="" opacity="0" style={{ fill }} />
        <text
          ref={setRef("status")} opacity="0" dominantBaseline="central"
          className="fill-foreground font-sans font-medium" style={{ fontSize, unicodeBidi: "plaintext" }}
        >
          {statusLabel}
        </text>
        <g ref={setRef("thumb")} filter={`url(#${uid}-shadow)`}>
          <ellipse
            ref={setRef("disc")} rx={(height - 10) / 2} ry={(height - 10) / 2}
            style={{ fill: "light-dark(var(--control-thumb), oklch(97% 0 0))" }}
          />
          <circle
            ref={setRef("spinner")} r="9" fill="none" strokeWidth="2.25"
            strokeLinecap="round" strokeDasharray="16 41" opacity="0"
            style={{ stroke: ink }}
          />
          <path
            ref={setRef("ink")} d="M-2.5 -6.5L3.5 0L-2.5 6.5" fill="none"
            strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round"
            style={{ stroke: ink }}
          />
          <path
            ref={setRef("inkDone")} d="M-2.5 -6.5L3.5 0L-2.5 6.5" fill="none"
            strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round"
            opacity="0" style={{ stroke: "var(--control-thumb)" }}
          />
        </g>
      </svg>
      <span id={`${uid}-hint`} className="sr-only">
        Drag the handle to the end, or hold Space or Enter.
      </span>
      <span role="status" className="sr-only">{announcement}</span>
    </div>
  );
}
