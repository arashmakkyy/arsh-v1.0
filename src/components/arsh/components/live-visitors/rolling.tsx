import { motion, useReducedMotion } from "motion/react";

/** One odometer digit: a 0-9 strip rolling inside a 1em window. */
function Digit({ value, height }: { value: number; height: number }) {
  const reduced = useReducedMotion();
  return (
    <span
      className="relative inline-block overflow-hidden align-baseline"
      style={{ height, width: "0.63em" }}
    >
      <span className="invisible block" style={{ height }}>
        0
      </span>
      <motion.span
        className="absolute start-0 top-0 flex flex-col"
        initial={false}
        animate={{ y: -value * height }}
        transition={
          reduced
            ? { duration: 0 }
            : { duration: 0.28, ease: [0.22, 1, 0.36, 1] }
        }
      >
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((digit) => (
          <span
            key={digit}
            className="flex items-center justify-center"
            style={{ height }}
          >
            {digit}
          </span>
        ))}
      </motion.span>
    </span>
  );
}

/** Tabular rolling number; a new leading digit grows in from zero width. */
export function RollingNumber({
  value,
  height,
  className = "",
}: {
  value: number;
  height: number;
  className?: string;
}) {
  const reduced = useReducedMotion();
  const digits = String(Math.max(0, Math.round(value))).split("");
  return (
    <span
      dir="ltr"
      aria-hidden="true"
      className={`inline-flex items-baseline tabular-nums ${className}`}
      style={{ height }}
    >
      {digits.map((digit, index) => {
        const place = digits.length - 1 - index;
        return (
          <motion.span
            key={place}
            className="inline-flex overflow-hidden"
            initial={reduced ? false : { width: 0, opacity: 0 }}
            animate={{ width: "auto", opacity: 1 }}
            transition={{ duration: reduced ? 0 : 0.28, ease: [0.22, 1, 0.36, 1] }}
          >
            <Digit value={Number(digit)} height={height} />
          </motion.span>
        );
      })}
    </span>
  );
}
