import { motion, useReducedMotion } from "motion/react";

/** Tabular digit reels: each digit rolls in place inside a reserved slot. */
export function RollingNumber({ value, className }: { value: string; className?: string }) {
  const reduce = useReducedMotion();
  const chars = [...value];
  return (
    <span dir="ltr" className={`inline-flex items-baseline tabular-nums ${className ?? ""}`} aria-hidden="true">
      {chars.map((ch, i) =>
        /\d/.test(ch) ? (
          <span key={`${chars.length - i}`} className="relative inline-block h-[1em] w-[0.62em] overflow-hidden leading-none">
            <span
              className="absolute inset-x-0 top-0 flex flex-col items-center"
              style={{
                transform: `translateY(-${Number(ch)}em)`,
                transition: reduce ? "none" : "transform 560ms cubic-bezier(0.22,1,0.36,1)",
                transitionDelay: reduce ? undefined : `${(chars.length - i) * 24}ms`,
              }}
            >
              {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => (
                <span key={d} className="h-[1em] leading-none">{d}</span>
              ))}
            </span>
          </span>
        ) : (
          <span key={`${chars.length - i}`} className="leading-none">{ch}</span>
        ),
      )}
    </span>
  );
}

/** Crossfading text swap keyed by value. */
export function SwapText({ value, className }: { value: string; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <motion.span
      key={value}
      className={`inline-block ${className ?? ""}`}
      initial={reduce ? false : { opacity: 0, y: 3 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24, ease: "easeOut" }}
    >
      {value}
    </motion.span>
  );
}
