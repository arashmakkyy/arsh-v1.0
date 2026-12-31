import { motion, useReducedMotion } from "motion/react";
import { motionTokens, pickTransition } from "./motion";

/**
 * Rolling count readout: digits roll in the direction of the change inside
 * fixed 8px columns, and the plural form reserves its width so the actions
 * beside the count never jump when the count crosses 1.
 */
export function RollingCount({
  count,
  noun,
  selectedLabel,
}: {
  count: number;
  noun: string;
  selectedLabel: string;
}) {
  const reduced = useReducedMotion();

  const digits = String(Math.max(0, count));
  const plural = count !== 1;
  const words = ` ${noun}${plural ? "s" : ""} ${selectedLabel}`;
  const reserve = ` ${noun}s ${selectedLabel}`;

  return (
    <span className="inline-flex items-center whitespace-nowrap text-xs leading-[17.4px] tracking-[-0.07px] text-secondary">
      <span aria-hidden="true" className="inline-flex items-center">
        <span
          dir="ltr"
          className="inline-flex font-medium text-accent dark:text-[color:oklch(from_var(--accent)_calc(l_+_0.17)_c_h)]"
        >
          {[...digits].map((char, index) => (
            <span key={index} className="relative inline-block h-[17.4px] w-2 shrink-0 overflow-hidden">
              <motion.span
                className="absolute inset-x-0 top-0 flex flex-col"
                initial={false}
                animate={{ y: -Number(char) * 17.4 }}
                transition={pickTransition(reduced, motionTokens.spring.smooth)}
              >
                {Array.from({ length: 10 }, (_, digit) => (
                  <span key={digit} className="h-[17.4px] text-center leading-[17.4px]">
                    {digit}
                  </span>
                ))}
              </motion.span>
            </span>
          ))}
        </span>
        <span className="relative ms-[3px] inline-block">
          <span className="invisible">{reserve}</span>
          <motion.span
            key={words}
            className="absolute inset-0"
            initial={reduced ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: reduced ? 0 : 0.18 }}
          >
            {words}
          </motion.span>
        </span>
      </span>
      <span aria-live="polite" className="sr-only">
        {count} {noun}
        {plural ? "s" : ""} {selectedLabel}
      </span>
    </span>
  );
}
