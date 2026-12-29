import { motion, useReducedMotion } from "motion/react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";

/**
 * Tabular rolling number: each digit is a 0-9 strip that springs to the
 * current value. Decorative — pair it with plain text for assistive tech.
 */
export function RollingNumber({
  value,
  className = "",
}: {
  value: number;
  className?: string;
}) {
  const reduced = useReducedMotion();
  const digits = String(Math.max(0, Math.round(value))).split("");
  return (
    <span
      aria-hidden
      dir="ltr"
      className={`inline-flex overflow-hidden tabular-nums ${className}`}
      style={{ height: "1.25em", lineHeight: "1.25em" }}
    >
      {digits.map((digit, place) => (
        <span key={`${digits.length}-${place}`} className="relative inline-block w-[0.62em]">
          <motion.span
            className="absolute inset-x-0 top-0 flex flex-col"
            initial={false}
            animate={{ y: `${-Number(digit) * 1.25}em` }}
            transition={pickTransition(reduced, motionTokens.spring.gentle)}
          >
            {Array.from({ length: 10 }, (_, d) => (
              <span key={d} style={{ height: "1.25em", lineHeight: "1.25em" }}>
                {d}
              </span>
            ))}
          </motion.span>
          <span className="invisible">{digit}</span>
        </span>
      ))}
    </span>
  );
}
