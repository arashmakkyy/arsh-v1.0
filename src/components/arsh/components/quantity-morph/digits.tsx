"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

/** One odometer column: a 0–9 wheel that rolls to its digit. */
function Column({ digit, place }: { digit: number; place: number }) {
  const reduced = useReducedMotion();
  return (
    <motion.span
      initial={{ width: 0, opacity: 0 }}
      animate={{ width: "1ch", opacity: 1 }}
      exit={{ width: 0, opacity: 0 }}
      transition={pickTransition(reduced, motionTokens.spring.smooth)}
      className="relative block h-[1em] shrink-0 overflow-hidden"
      data-place={place}
    >
      <motion.span
        className="absolute inset-x-0 top-0 flex flex-col items-center"
        initial={false}
        animate={{ y: `${-digit}em` }}
        transition={pickTransition(reduced, {
          type: "spring",
          stiffness: 420,
          damping: 34,
          mass: 0.9,
        })}
      >
        {DIGITS.map((d) => (
          <span key={d} className="block h-[1em] leading-none">
            {d}
          </span>
        ))}
      </motion.span>
    </motion.span>
  );
}

/**
 * Rolling digits keyed by place value, so 9 → 10 keeps the ones column
 * the ones column while a tens column grows beside it. The feathered
 * window fades digits as they leave.
 */
export function RollingDigits({ value }: { value: number }) {
  const text = String(Math.max(0, Math.trunc(value)));
  const chars = [...text];
  return (
    <span
      aria-hidden="true"
      dir="ltr"
      className="flex items-center justify-center [mask-image:linear-gradient(to_bottom,transparent,black_22%,black_78%,transparent)]"
    >
      <AnimatePresence initial={false}>
        {chars.map((char, index) => {
          const place = chars.length - 1 - index;
          return <Column key={place} digit={Number(char)} place={place} />;
        })}
      </AnimatePresence>
    </span>
  );
}
