import { motion, useReducedMotion } from "motion/react";
import { motionTokens, pickTransition } from "./motion";

/**
 * Rolling-digit counter: each digit column rolls to its new value inside a
 * 1.32em window with negative block margins (net 1em), offset so the active
 * glyph sits on the inherited line-height baseline, matching plain text
 * symbols (e.g. "$") at any font size. Inactive glyphs fade out so no
 * neighbour slivers show in the taller window.
 */
export function Counter({ text, className }: { text: string; className?: string }) {
  const reduced = useReducedMotion();
  return (
    <span className={`inline-block h-[1em] ${className ?? ""}`}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" dir="ltr" className="inline-flex items-center">
        {[...text].map((char, i) =>
          /\d/.test(char) ? (
            <span
              key={i}
              className="relative -my-[0.16em] inline-block h-[1.32em] w-[0.6em] shrink-0 overflow-hidden"
            >
              <motion.span
                className="absolute inset-x-0 top-[calc((1.32em-1lh)/2)] flex flex-col"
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
