import { motion, useReducedMotion } from "motion/react";
import { motionTokens, pickTransition } from "./motion";
import { cn } from "./cn";

/**
 * Rolling readout: each digit rolls inside a fixed-height column when the
 * value changes; separators stay static. The plain value is exposed to
 * assistive tech and the rolling columns are decorative.
 */
export function RollingValue({
  value,
  lineHeight,
  className,
}: {
  value: string;
  lineHeight: number;
  className?: string;
}) {
  const reduced = useReducedMotion();
  return (
    <span className={cn("inline-flex", className)}>
      <span className="sr-only">{value}</span>
      <span aria-hidden="true" dir="ltr" className="inline-flex">
        {[...value].map((char, index) =>
          /\d/.test(char) ? (
            <span
              key={index}
              className="relative inline-block shrink-0 overflow-hidden"
              style={{ height: lineHeight, width: "0.606em" }}
            >
              <motion.span
                className="absolute inset-x-0 top-0 flex flex-col items-center"
                initial={false}
                animate={{ y: -Number(char) * lineHeight }}
                transition={pickTransition(reduced, motionTokens.spring.smooth)}
              >
                {Array.from({ length: 10 }, (_, digit) => (
                  <span key={digit} style={{ height: lineHeight, lineHeight: `${lineHeight}px` }}>
                    {digit}
                  </span>
                ))}
              </motion.span>
            </span>
          ) : (
            <span key={index} style={{ lineHeight: `${lineHeight}px` }}>
              {char}
            </span>
          ),
        )}
      </span>
    </span>
  );
}

/** Status text that rises and fades when it swaps. */
export function SwapText({ text, className }: { text: string; className?: string }) {
  const reduced = useReducedMotion();
  return (
    <span className={className}>
      <motion.span
        dir="auto"
        key={text}
        className="block"
        initial={reduced ? false : { opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reduced ? 0 : 0.22, ease: [0.22, 1, 0.36, 1] }}
      >
        {text}
      </motion.span>
    </span>
  );
}
