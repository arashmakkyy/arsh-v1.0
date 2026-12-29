import { motion, useReducedMotion } from "motion/react";
import { motionTokens, pickTransition } from "./motion";

/** Rolling digit counter: each glyph column springs to its digit. */
export function RollingNumber({ value, prefix = "" }: { value: number; prefix?: string }) {
  const reduced = useReducedMotion();
  const text = value.toLocaleString("en-US");
  return (
    <span dir="ltr" className="inline-flex items-baseline [unicode-bidi:isolate]">
      <span className="sr-only">{prefix}{text}</span>
      {prefix ? <span aria-hidden="true">{prefix}</span> : null}
      <span aria-hidden="true" className="inline-flex">
        {[...text].map((ch, i) =>
          /\d/.test(ch) ? (
            <span key={i} className="relative inline-block h-[1em] w-[0.62em] overflow-hidden">
              <motion.span
                className="absolute inset-x-0 top-0 flex flex-col"
                initial={false}
                animate={{ y: `${-Number(ch)}em` }}
                transition={pickTransition(reduced, motionTokens.spring.smooth)}
              >
                {Array.from({ length: 10 }, (_, d) => (
                  <span key={d} className="flex h-[1em] items-center justify-center leading-none">{d}</span>
                ))}
              </motion.span>
            </span>
          ) : (
            <span key={i} className="leading-none">{ch}</span>
          ),
        )}
      </span>
    </span>
  );
}
