import { AnimatePresence, motion, useAnimationControls } from "motion/react";
import { useEffect, useRef } from "react";
import { motionTokens } from "../../lib/motion-tokens";

const GLYPHS = Array.from({ length: 30 }, (_, index) => index % 10);

function DigitColumn({
  digit,
  direction,
  place,
  reduced,
}: {
  digit: number;
  direction: -1 | 0 | 1;
  place: number;
  reduced: boolean;
}) {
  const controls = useAnimationControls();
  const position = useRef(digit + 10);
  const first = useRef(true);

  useEffect(() => {
    const current = position.current;
    let target = digit + 10;
    if (!first.current && !reduced) {
      if (direction > 0) {
        target = current;
        while (target % 10 !== digit) target += 1;
      } else if (direction < 0) {
        target = current;
        while (((target % 10) + 10) % 10 !== digit) target -= 1;
      } else {
        const options = [digit, digit + 10, digit + 20];
        target = options.reduce((best, option) =>
          Math.abs(option - current) < Math.abs(best - current) ? option : best,
        );
      }
    }
    first.current = false;
    position.current = target;
    if (reduced || target === current) {
      void controls.set({ y: `${-target * 1.3}em` });
      return;
    }
    void controls
      .start({
        y: `${-target * 1.3}em`,
        transition: { ...motionTokens.spring.smooth, delay: place * 0.025 },
      })
      .then(() => {
        position.current = digit + 10;
        void controls.set({ y: `${-(digit + 10) * 1.3}em` });
      });
  }, [digit, direction, place, reduced, controls]);

  return (
    <span className="relative inline-block h-[1.3em] overflow-hidden align-top">
      <span className="invisible">{digit}</span>
      <motion.span
        aria-hidden="true"
        className="absolute inset-0 flex flex-col"
        initial={{ y: `${-(digit + 10) * 1.3}em` }}
        animate={controls}
      >
        {GLYPHS.map((glyph, index) => (
          <span key={index} className="block h-[1.3em] leading-[1.3]">
            {glyph}
          </span>
        ))}
      </motion.span>
    </span>
  );
}

/**
 * A formatted number whose digits roll like an odometer: ones first, each
 * higher place a beat later, turning the way the value moved.
 */
export function RollingNumber({
  text,
  direction,
  reduced,
}: {
  text: string;
  direction: -1 | 0 | 1;
  reduced: boolean;
}) {
  const chars = [...text];
  let digitPlace = -1;
  const places: number[] = chars.map(() => -1);
  for (let index = chars.length - 1; index >= 0; index -= 1) {
    if (/\d/.test(chars[index] ?? "")) {
      digitPlace += 1;
      places[index] = digitPlace;
    }
  }
  return (
    <span aria-hidden="true" className="inline-flex leading-[1.3] tabular-nums">
      <AnimatePresence initial={false}>
        {chars.map((char, index) => {
          const key = `c${chars.length - 1 - index}`;
          const isDigit = /\d/.test(char);
          return (
            <motion.span
              key={key}
              className="inline-block overflow-hidden"
              initial={reduced ? false : { width: 0, opacity: 0 }}
              animate={{ width: "auto", opacity: 1 }}
              exit={reduced ? { opacity: 0 } : { width: 0, opacity: 0 }}
              transition={motionTokens.spring.smooth}
            >
              {isDigit ? (
                <DigitColumn
                  digit={Number(char)}
                  direction={direction}
                  place={places[index] ?? 0}
                  reduced={reduced}
                />
              ) : (
                <span className="inline-block h-[1.3em] leading-[1.3]">{char === " " ? "\u00a0" : char}</span>
              )}
            </motion.span>
          );
        })}
      </AnimatePresence>
    </span>
  );
}
