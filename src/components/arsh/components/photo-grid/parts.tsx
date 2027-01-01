import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";

export interface GridPhoto {
  id: string;
  src: string;
  srcSet?: string;
  alt: string;
  width: number;
  height: number;
  title: string;
  detail?: string;
}

export interface PhotoGridLabels {
  photos: string;
  favorite: string;
  perRow: string;
  back: string;
  previous: string;
  next: string;
  viewer: string;
  strip: string;
  of: string;
}

export const DEFAULT_LABELS: PhotoGridLabels = {
  photos: "photos",
  favorite: "favorite",
  perRow: "{count} photos per row",
  back: "Back to all photos",
  previous: "Previous photo",
  next: "Next photo",
  viewer: "Photo viewer",
  strip: "Photos",
  of: "of",
};

/** Accent that lightens in dark mode so marks stay legible on dark surfaces. */
export const accentInk =
  "light-dark(var(--accent), oklch(from var(--accent) max(l, min(l + 0.08, 0.63)) c h))";

/** Grid-density glyph: an n×n field of rounded squares in a 16px box. */
export function ZoomIcon({ count }: { count: number }) {
  const gap = count >= 5 ? 1 : count >= 3 ? 1 : 2;
  const size = (14 - (count - 1) * gap) / count;
  const cells = [];
  for (let row = 0; row < count; row++) {
    for (let col = 0; col < count; col++) {
      cells.push(
        <rect
          key={`${row}-${col}`}
          x={1 + col * (size + gap)}
          y={1 + row * (size + gap)}
          width={size}
          height={size}
          rx={count >= 5 ? 0.5 : 1.25}
          fill="currentColor"
        />,
      );
    }
  }
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" className="relative block">
      {cells}
    </svg>
  );
}

/** A count that rolls vertically with a short blur when it changes. */
export function RollingNumber({ value }: { value: number }) {
  const reduced = useReducedMotion();
  return (
    <span className="relative inline-flex h-[1.45em] min-w-[1ch] items-center overflow-hidden tabular-nums">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={value}
          initial={reduced ? { opacity: 0 } : { y: "70%", opacity: 0, filter: "blur(3px)" }}
          animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
          exit={reduced ? { opacity: 0 } : { y: "-70%", opacity: 0, filter: "blur(3px)" }}
          transition={pickTransition(reduced, motionTokens.spring.snappy)}
          className="inline-block"
        >
          {value}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

interface GlassButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
}

/** Round frosted control used by the viewer bar and arrows. */
export function GlassButton({ children, className = "", ...rest }: GlassButtonProps) {
  return (
    <button
      type="button"
      {...rest}
      className={`grid size-10 shrink-0 place-items-center rounded-full border border-border bg-surface text-foreground shadow-[0_1px_2px_oklch(0%_0_0/0.04)] transition hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-outline)] disabled:pointer-events-none disabled:opacity-35 @max-[479px]:size-11 ${className}`}
    >
      {children}
    </button>
  );
}
