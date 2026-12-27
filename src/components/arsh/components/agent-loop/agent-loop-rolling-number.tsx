"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { motionTokens } from "../../lib/motion-tokens";
import { cn } from "./cn";

export interface RollingNumberProps {
  value: number;
  max?: number;
  reduced: boolean;
  className?: string;
}

/** A tabular count that rolls in the direction of change inside a reserved width. */
export function RollingNumber({ value, max = 9, reduced, className }: RollingNumberProps) {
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
            duration: motionTokens.duration.fast,
            ease: [...motionTokens.ease.enter],
          }}
        >
          {value}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}
