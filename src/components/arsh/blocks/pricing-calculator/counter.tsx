import { motion, useReducedMotion } from "motion/react";
import { motionTokens, pickTransition } from "./motion";

/**
 * Rolling-digit counter: each digit column rolls to its new value.
 * Column window is 1.2em tall with -0.1em block margins (net 1em), and the
 * glyph stack is offset by (1.2em - 1lh) / 2 so the active glyph's baseline
 * sits exactly on the inherited line-height baseline, matching plain text
 * (e.g. the "$" symbol) at any font size. Inactive glyphs fade out, as in
 * the reference, so no neighbour slivers show in the taller window.
 */
export function Counter({ text, className }: { text: string; className?: string }) {
  const reduced = useReducedMotion();
  return (
    <span className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" dir="ltr" className="inline-flex items-center">
        {[...text].map((char, i) =>
          /\d/.test(char) ? (
            <span
              key={i}
              className="relative -my-[0.1em] inline-block h-[1.2em] w-[0.63em] shrink-0 overflow-hidden"
            >
              <motion.span
                className="absolute inset-x-0 top-[calc((1.2em-1lh)/2)] flex flex-col"
                initial={false}
                animate={{ y: `${-Number(char)}em` }}
                transition={pickTransition(reduced, motionTokens.spring.smooth)}
              >
                {Array.from({ length: 10 }, (_, d) => (
                  <span
                    key={d}
                    className="h-[1em] text-center leading-[inherit] transition-opacity duration-300"
                    style={{ opacity: d === Number(char) ? 1 : 0 }}
                  >
                    {d}
                  </span>
                ))}
              </motion.span>
            </span>
          ) : (
            <span key={i} className="leading-[inherit]">
              {char}
            </span>
          ),
        )}
      </span>
    </span>
  );
}
