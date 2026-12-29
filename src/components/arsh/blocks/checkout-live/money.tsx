import { motion, useReducedMotion } from "motion/react";
import { motionTokens, pickTransition } from "./motion";

export function formatMoney(cents: number, currency: string): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency", currency, minimumFractionDigits: 2,
  }).format(cents / 100);
}

/** Amount whose digits roll vertically to their new value. */
export function RollingMoney({ cents, currency, className }: {
  cents: number; currency: string; className?: string;
}) {
  const reduced = useReducedMotion();
  const text = formatMoney(cents, currency);
  return (
    <span className={className} dir="ltr">
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className="inline-flex tabular-nums">
        {[...text].map((ch, i) =>
          /\d/.test(ch) ? (
            <span key={i} className="relative inline-block h-[1em] w-[0.58em] overflow-hidden leading-none">
              <motion.span
                className="absolute start-0 top-0 flex flex-col"
                initial={false}
                animate={{ y: `-${Number(ch)}em` }}
                transition={pickTransition(reduced, motionTokens.spring.snappy)}
              >
                {"0123456789".split("").map((d) => (
                  <span key={d} className="h-[1em] leading-none">{d}</span>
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
