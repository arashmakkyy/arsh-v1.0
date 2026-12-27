import { motionTokens as baseTokens, pickTransition } from "../../lib/motion-tokens";

/** Local activity presets derived from the shared Arsh motion tokens. */
export const motionTokens = {
  ...baseTokens,
  activity: {
    /** Ring sweep: settles without overshoot and redirects smoothly mid-flight. */
    sweep: { type: "spring", stiffness: 170, damping: 26, mass: 1 } as const,
    /** Counters: critically damped so digits land on the exact amount. */
    count: { type: "spring", stiffness: 300, damping: 35, mass: 1 } as const,
    /** Week picker highlight: crisp, immediate tracking. */
    indicator: baseTokens.spring.snappy,
  },
} as const;

export { pickTransition };
