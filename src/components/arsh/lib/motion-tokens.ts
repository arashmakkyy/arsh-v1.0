import type { Transition } from "motion/react";

/**
 * Arsh UI shared calm-motion physics, easings, morph presets, and reduced-motion helper.
 * Preserves the full standard motion token shape (`duration`, `ease`, `spring`, `morph`)
 * plus Arsh's `reduced` presets and `pickTransition` helper for consistent accessibility.
 */
export const motionTokens = {
  duration: {
    instant: 0.1,
    fast: 0.15,
    standard: 0.22,
    considered: 0.36,
    slow: 0.5,
  },

  ease: {
    standard: [0.22, 1, 0.36, 1] as const,
    enter: [0.16, 1, 0.3, 1] as const,
    exit: [0.7, 0, 0.84, 0] as const,
    inOut: [0.65, 0, 0.35, 1] as const,
  },

  spring: {
    /** Ultra-crisp pointer feedback (buttons, switches, toggles, checkmarks) */
    snappy: { type: "spring", stiffness: 520, damping: 36, mass: 0.9 } as const satisfies Transition,
    /** Immediate interactive tracking (tabs, segmented highlights, popovers) */
    responsive: { type: "spring", stiffness: 440, damping: 34, mass: 0.95 } as const satisfies Transition,
    /** Smooth layout transitions, disclosures, row inserts, list reorders */
    smooth: { type: "spring", stiffness: 360, damping: 34, mass: 1 } as const satisfies Transition,
    /** Larger surfaces, modals, sheets, drawers */
    gentle: { type: "spring", stiffness: 270, damping: 31, mass: 1.05 } as const satisfies Transition,
  },

  morph: {
    /** Per-glyph stagger in seconds (or multiply by 1000 for WAAPI ms) */
    stagger: 0.028,
    /** Subtle blur radius in px during glyph/label morphs */
    blur: 4,
    /** Exit/enter durations in seconds for label and icon morphs */
    exitDuration: 0.14,
    enterDuration: 0.22,
  },

  reduced: {
    instant: { duration: 0 } as const satisfies Transition,
    fade: { duration: 0.12, ease: [0.22, 1, 0.36, 1] as const } as const satisfies Transition,
  },
} as const;

/**
 * Select the reduced-motion fallback whenever `useReducedMotion()` is true.
 */
export function pickTransition(
  reduced: boolean | null | undefined,
  normal: Transition,
  fallback: Transition = motionTokens.reduced.fade,
): Transition {
  return reduced ? fallback : normal;
}
