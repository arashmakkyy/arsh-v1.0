"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cn } from "./cn";

export interface RollingNumberProps {
  value: number;
  max?: number;
  className?: string;
}

/** A tabular count that rolls in the direction of change inside a reserved width. */
export function RollingNumber({ value, max = 9, className }: RollingNumberProps) {
  const reduced = useReducedMotion() ?? false;
  const [track, setTrack] = useState({ value, direction: 1 });
  if (track.value !== value) {
    setTrack({ value, direction: value > track.value ? 1 : -1 });
  }
  const width = `${Math.max(1, String(Math.max(max, value)).length)}ch`;
  return (
    <span
      className={cn("relative inline-grid overflow-hidden align-baseline tabular-nums", className)}
      style={{ width, minWidth: width }}
      aria-hidden="true"
    >
      <AnimatePresence mode="popLayout" initial={false} custom={track.direction}>
        <motion.span
          key={value}
          className="col-start-1 row-start-1 inline-grid place-items-center"
          custom={track.direction}
          initial={reduced ? { opacity: 0 } : { opacity: 0, y: track.direction * 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduced ? { opacity: 0 } : { opacity: 0, y: track.direction * -8 }}
          transition={{
            duration: reduced ? 0.12 : 0.16,
            ease: [0.16, 1, 0.3, 1],
          }}
        >
          {value}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}
