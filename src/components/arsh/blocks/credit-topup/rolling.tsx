import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { motionTokens } from "./motion";

const STRIP = Array.from({ length: 31 }, (_, i) => i % 10);

function Digit({
  digit,
  direction,
  laps,
  duration,
  cellEm,
  widthEm,
  enter,
}: {
  digit: number;
  direction: number;
  laps: boolean;
  duration: number;
  cellEm: number;
  widthEm: number;
  enter: boolean;
}) {
  const reduced = useReducedMotion();
  const [pos, setPos] = useState(10 + digit);
  const prev = useRef(digit);
  useEffect(() => {
    if (prev.current === digit) return;
    prev.current = digit;
    setPos((p) => {
      const cur = ((p % 10) + 10) % 10;
      let delta = (digit - cur + 10) % 10;
      if (direction < 0) delta -= 10;
      if (laps && direction !== 0) delta += direction > 0 ? 10 : -10;
      return p + delta;
    });
  }, [digit, direction, laps]);
  return (
    <motion.span
      className="inline-block overflow-hidden align-baseline"
      style={{ height: `${cellEm}em` }}
      initial={enter && !reduced ? { width: 0, opacity: 0 } : false}
      animate={{ width: `${widthEm}em`, opacity: 1 }}
      transition={reduced ? { duration: 0 } : motionTokens.spring.smooth}
    >
      <motion.span
        className="flex flex-col items-center"
        animate={{ y: `${-pos * cellEm}em` }}
        transition={
          reduced
            ? { duration: 0 }
            : { duration, ease: motionTokens.ease.standard }
        }
      >
        {STRIP.map((d, i) => (
          <span
            key={i}
            className="block text-center"
            style={{ height: `${cellEm}em`, lineHeight: `${cellEm}em`, width: `${widthEm}em` }}
          >
            {d}
          </span>
        ))}
      </motion.span>
    </motion.span>
  );
}

export function RollingNumber({
  text,
  duration = 0.24,
  laps = false,
  cellEm = 1.2,
  widthEm = 0.61,
  className,
}: {
  text: string;
  duration?: number;
  laps?: boolean;
  cellEm?: number;
  widthEm?: number;
  className?: string;
}) {
  const prevText = useRef(text);
  const mounted = useRef(false);
  const numeric = (s: string) => Number(s.replace(/[^0-9.]/g, "")) || 0;
  const direction = Math.sign(numeric(text) - numeric(prevText.current));
  useEffect(() => {
    prevText.current = text;
    mounted.current = true;
  }, [text]);
  const chars = [...text];
  let digitIndex = 0;
  const totalDigits = chars.filter((c) => /[0-9]/.test(c)).length;
  return (
    <span className={className} dir="ltr">
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className="inline-flex items-baseline [font-variant-numeric:tabular-nums]">
        {chars.map((c, i) => {
          if (!/[0-9]/.test(c)) {
            return (
              <span key={`s${i}`} className="inline-block" style={{ lineHeight: `${cellEm}em` }}>
                {c}
              </span>
            );
          }
          const fromRight = totalDigits - 1 - digitIndex;
          digitIndex += 1;
          return (
            <Digit
              key={`d${fromRight}`}
              digit={Number(c)}
              direction={direction}
              laps={laps && fromRight < 2}
              duration={duration}
              cellEm={cellEm}
              widthEm={widthEm}
              enter={mounted.current}
            />
          );
        })}
      </span>
    </span>
  );
}

export function formatCredits(n: number): string {
  return n.toLocaleString("en-US");
}

export function formatMoney(n: number, currency: string): string {
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(n);
  } catch {
    return `$${n.toFixed(2)}`;
  }
}

export function formatMoneyShort(n: number, currency: string): string {
  const whole = Number.isInteger(n);
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      minimumFractionDigits: whole ? 0 : 2,
      maximumFractionDigits: whole ? 0 : 2,
    }).format(n);
  } catch {
    return whole ? `$${n}` : `$${n.toFixed(2)}`;
  }
}
