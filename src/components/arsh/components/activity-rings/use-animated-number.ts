"use client";

import { useEffect } from "react";
import { animate, useMotionValue, type MotionValue, type Transition } from "motion/react";

/**
 * Springs a motion value toward its target whenever it changes, starting from whatever is
 * currently on screen so a quick second change redirects mid-flight. Reduced motion jumps.
 */
export function useAnimatedNumber(
  target: number,
  live: boolean,
  reduced: boolean,
  transition: Transition,
): MotionValue<number> {
  const value = useMotionValue(0);
  useEffect(() => {
    if (reduced) {
      value.jump(target);
      return;
    }
    if (!live) return;
    const controls = animate(value, target, transition);
    return () => controls.stop();
  }, [live, reduced, target, transition, value]);
  return value;
}
