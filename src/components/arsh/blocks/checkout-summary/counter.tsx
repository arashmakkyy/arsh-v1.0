import { motion, useReducedMotion } from "motion/react";
import { motionTokens, pickTransition } from "./motion";

/** Rolling total: currency sign plus digit columns that spring to each digit. */
export function RollingTotal({
  value,
  currency,
  decimals,
  formatted,
}: {
  value: number;
  currency: string;
  decimals: number;
  formatted: string;
}) {
  const reduced = useReducedMotion();
  const text = Math.abs(value).toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  return (
    <span
      dir="ltr"
      className="inline-flex items-baseline text-[20px] leading-[26px] font-medium tracking-[-0.02em] tabular-nums [unicode-bidi:isolate]"
    >
      <span className="sr-only">{formatted}</span>
      <span aria-hidden="true">{currency}</span>
      <span aria-hidden="true" className="inline-flex">
        {[...text].map((ch, i) =>
          /\d/.test(ch) ? (
            <span key={i} className="relative inline-block h-[26px] w-[0.6em] overflow-hidden">
              <motion.span
                className="flex flex-col"
                initial={false}
                animate={{ y: `${-Number(ch) * 26}px` }}
                transition={pickTransition(reduced, motionTokens.spring.smooth)}
              >
                {Array.from({ length: 10 }, (_, d) => (
                  <span key={d} className="flex h-[26px] items-center justify-center leading-[26px]">
                    {d}
                  </span>
                ))}
              </motion.span>
            </span>
          ) : (
            <span key={i} className="leading-[26px]">
              {ch}
            </span>
          ),
        )}
      </span>
    </span>
  );
}
