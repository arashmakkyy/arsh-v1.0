import { motionTokens as baseTokens, pickTransition } from "../../lib/motion-tokens";

const spring = {
  ...baseTokens.spring,
  snappy: { ...baseTokens.spring.snappy, visualDuration: 0.2, bounce: 0 },
  responsive: { ...baseTokens.spring.responsive, visualDuration: 0.24, bounce: 0 },
  smooth: { ...baseTokens.spring.smooth, visualDuration: 0.3, bounce: 0 },
  gentle: { ...baseTokens.spring.gentle, visualDuration: 0.42, bounce: 0 },
  morph: { type: "spring", visualDuration: 0.3, bounce: 0 },
} as const;

export const motionTokens = {
  ...baseTokens,
  duration: { ...baseTokens.duration, exit: 0.14 },
  spring,
  stagger: { item: 0.035, line: 0.055, word: 0.028, char: 0.018 },
  blur: { subtle: 2, soft: 4, text: 6 },
} as const;

export { pickTransition };
