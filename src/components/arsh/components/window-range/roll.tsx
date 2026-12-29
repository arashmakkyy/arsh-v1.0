import { AnimatePresence, motion } from "motion/react";
import { motionTokens } from "../../lib/motion-tokens";

/**
 * A readout whose digits roll in a column and whose words slide as a whole,
 * in the direction of change. During a drag it updates in place.
 */
export function Roll({
  text,
  dir,
  instant,
  reduced,
}: {
  text: string;
  dir: 1 | -1;
  instant: boolean;
  reduced: boolean;
}) {
  const tokens = text.match(/\d|[^\d\s]+|\s+/g) ?? [text];
  return (
    <span aria-hidden="true" dir="ltr" className="inline-flex items-baseline whitespace-pre">
      {tokens.map((token, i) =>
        /^\d$/.test(token) ? (
          <span
            key={i}
            className="relative inline-block h-[1em] w-[0.62em] overflow-hidden tabular-nums"
          >
            <span
              className="absolute inset-x-0 top-0 flex flex-col"
              style={{
                transform: `translateY(-${Number(token)}em)`,
                transition:
                  instant || reduced
                    ? "none"
                    : `transform 0.38s cubic-bezier(${motionTokens.ease.standard.join(",")})`,
              }}
            >
              {Array.from({ length: 10 }, (_, d) => (
                <span key={d} className="h-[1em] leading-none">
                  {d}
                </span>
              ))}
            </span>
          </span>
        ) : (
          <span key={i} className="relative inline-block overflow-hidden">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={token}
                className="inline-block whitespace-pre"
                initial={
                  instant || reduced ? false : { y: `${dir * 0.7}em`, opacity: 0 }
                }
                animate={{ y: 0, opacity: 1 }}
                exit={
                  instant || reduced
                    ? { opacity: 0 }
                    : { y: `${dir * -0.7}em`, opacity: 0 }
                }
                transition={motionTokens.spring.responsive}
              >
                {token}
              </motion.span>
            </AnimatePresence>
          </span>
        ),
      )}
    </span>
  );
}
