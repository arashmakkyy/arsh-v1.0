import { motionTokens as baseTokens, pickTransition } from "../../lib/motion-tokens";

const spring = {
  ...baseTokens.spring,
  snappy: { ...baseTokens.spring.snappy, visualDuration: 0.18, bounce: 0.16 },
  responsive: { ...baseTokens.spring.responsive, visualDuration: 0.24, bounce: 0.14 },
  smooth: { ...baseTokens.spring.smooth, visualDuration: 0.32, bounce: 0.12 },
  gentle: { ...baseTokens.spring.gentle, visualDuration: 0.42, bounce: 0.1 },
  morph: { type: "spring", stiffness: 320, damping: 28, mass: 0.95, visualDuration: 0.34, bounce: 0.12 },
} as const;

export const motionTokens = {
  ...baseTokens,
  duration: { ...baseTokens.duration, exit: 0.14 },
  spring,
  stagger: { item: 0.035, line: 0.055, word: 0.028, char: 0.018 },
  blur: { subtle: 2, soft: 4, text: 6 },
} as const;

export { pickTransition };
