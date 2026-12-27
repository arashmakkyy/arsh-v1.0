"use client";

import type { ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";
import { cn } from "./cn";
import { useReducedMotion } from "./use-reduced-motion";

const swapTransition = { duration: 0.16, ease: [...motionTokens.ease.enter] as [number, number, number, number] };
const iconTransition = { duration: motionTokens.duration.fast, ease: [...motionTokens.ease.standard] as [number, number, number, number] };

/** One crossfade when the text changes. Used for labels, statuses and footer hints. */
export function SwapText({ text, className }: { text: string; className?: string }) {
  const reduced = useReducedMotion();
  return (
    <span className={cn("inline-grid max-w-full overflow-hidden align-bottom", className)}>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={text}
          className="col-start-1 row-start-1 min-w-0 truncate"
          initial={reduced ? { opacity: 0 } : { opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduced ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, y: -4, transition: { duration: motionTokens.duration.instant, ease: [...motionTokens.ease.standard] } }}
          transition={pickTransition(reduced, swapTransition)}
        >
          {text}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

/** One crossfade when the icon changes. */
export function SwapIcon({
  iconKey,
  children,
  className,
}: {
  iconKey: string;
  children: ReactNode;
  className?: string;
}) {
  const reduced = useReducedMotion();
  return (
    <span className={cn("relative grid size-4 shrink-0 place-items-center", className)}>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={iconKey}
          className="inline-flex items-center justify-center"
          initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.7 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={reduced ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, scale: 0.7, transition: { duration: motionTokens.duration.instant, ease: [...motionTokens.ease.standard] } }}
          transition={pickTransition(reduced, iconTransition)}
        >
          {children}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

/** Swap a small group of nodes, such as the footer hints, on a key change. */
export function SwapNode({
  swapKey,
  children,
  className,
}: {
  swapKey: string;
  children: ReactNode;
  className?: string;
}) {
  const reduced = useReducedMotion();
  return (
    <span className="inline-grid max-w-full overflow-hidden">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={swapKey}
          className={cn("col-start-1 row-start-1 inline-flex items-center", className)}
          initial={reduced ? { opacity: 0 } : { opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduced ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, y: -4, transition: { duration: motionTokens.duration.instant, ease: [...motionTokens.ease.standard] } }}
          transition={pickTransition(reduced, swapTransition)}
        >
          {children}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

/** A check mark whose path draws once on mount. Instant under reduced motion. */
export function CheckDraw({
  className,
  path = "M3.25 8.5 6.5 11.75 12.75 4.75",
  viewBox = "0 0 16 16",
  strokeWidth = 1.75,
}: {
  className?: string;
  path?: string;
  viewBox?: string;
  strokeWidth?: number;
}) {
  const reduced = useReducedMotion();
  return (
    <svg viewBox={viewBox} aria-hidden="true" focusable="false" className={cn("size-4 shrink-0", className)}>
      <motion.path
        d={path}
        fill="none"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={reduced ? { opacity: 0 } : { pathLength: 0, opacity: 0 }}
        animate={reduced ? { opacity: 1 } : { pathLength: 1, opacity: 1 }}
        transition={
          reduced
            ? { duration: 0 }
            : { pathLength: { duration: 0.3, ease: [...motionTokens.ease.enter] }, opacity: { duration: 0.08 } }
        }
      />
    </svg>
  );
}
