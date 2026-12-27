import type { Transition, Variants } from "motion/react";
import { motionTokens as baseTokens, pickTransition } from "../../lib/motion-tokens";

/** Critically damped (damping = 2 * sqrt(stiffness)), settling in about 260ms without overshoot. */
export const planSpring: Transition = {
  type: "spring",
  stiffness: 380,
  damping: 39,
  mass: 1,
};

export const planFade: Transition = {
  duration: baseTokens.duration.fast,
  ease: [...baseTokens.ease.enter] as [number, number, number, number],
};

export const planEnter: Transition = {
  duration: baseTokens.duration.standard,
  ease: [...baseTokens.ease.enter] as [number, number, number, number],
};

export const motionTokens = {
  ...baseTokens,
  spring: { ...baseTokens.spring, plan: planSpring },
} as const;

export function rowSpring(reduced: boolean): Transition {
  return pickTransition(reduced, planSpring, { duration: 0 });
}

export function rowVariants(reduced: boolean): Variants {
  if (reduced) {
    return {
      initial: { opacity: 0 },
      animate: { opacity: 1, transition: { duration: baseTokens.duration.fast } },
      exit: { opacity: 0, transition: { duration: 0 } },
    };
  }
  return {
    initial: { height: 0, opacity: 0 },
    animate: { height: "auto", opacity: 1, transition: planSpring },
    exit: { height: 0, opacity: 0, transition: planSpring },
  };
}

export function lineVariants(reduced: boolean): Variants {
  if (reduced) {
    return {
      initial: { opacity: 0 },
      animate: { opacity: 1, transition: { duration: baseTokens.duration.fast } },
      exit: { opacity: 0, transition: { duration: 0 } },
    };
  }
  return {
    initial: { height: 0, opacity: 0 },
    animate: { height: "auto", opacity: 1, transition: planSpring },
    exit: { height: 0, opacity: 0, transition: planSpring },
  };
}

export { pickTransition };
