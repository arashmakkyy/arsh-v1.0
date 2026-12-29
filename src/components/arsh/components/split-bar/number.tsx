"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";

/**
 * A formatted number whose digits roll like an odometer, in the direction
 * the value changed. Symbols (grouping, decimal point, percent) sit still.
 * Hidden from assistive technology; callers carry the same figure as text.
 */
export function RollingNumber({
  text,
  value,
  className,
}: {
  text: string;
  value: number;
  className?: string;
}) {
  const reduced = useReducedMotion() ?? false;
  const [direction, setDirection] = useState(1);
  const prevValue = useRef(value);
  useEffect(() => {
    if (value !== prevValue.current) {
      setDirection(value > prevValue.current ? 1 : -1);
      prevValue.current = value;
    }
  }, [value]);

  // Align columns from the end so a growing figure keeps its units in place.
  const chars = [...text];
  return (
    <span
      aria-hidden="true"
      dir="ltr"
      className={`inline-flex items-baseline tabular-nums ${className ?? ""}`}
    >
      {chars.map((char, i) =>
        /\d/.test(char) ? (
          <DigitColumn
            key={`${chars.length - i}`}
            digit={Number(char)}
            direction={direction}
            reduced={reduced}
          />
        ) : (
          <span key={`${chars.length - i}`} className="inline-block">
            {char}
          </span>
        ),
      )}
    </span>
  );
}

function DigitColumn({
  digit,
  direction,
  reduced,
}: {
  digit: number;
  direction: number;
  reduced: boolean;
}) {
  // A continuous position on a repeating 0-9 strip, advanced in the
  // direction of change so 9 -> 0 keeps rolling forward.
  const [position, setPosition] = useState(digit);
  const prev = useRef({ digit, direction });
  useEffect(() => {
    const { digit: from } = prev.current;
    if (from !== digit) {
      const forward = (((digit - from) % 10) + 10) % 10;
      const step = direction >= 0 ? forward : forward - 10;
      setPosition((p) => p + step);
      prev.current = { digit, direction };
    }
  }, [digit, direction]);

  const strip = Array.from({ length: 30 }, (_, i) => i % 10);
  return (
    <span
      className="relative inline-block overflow-hidden"
      style={{ height: "1lh" }}
    >
      <span className="invisible inline-block">0</span>
      <span
        className="absolute inset-0 flex flex-col items-center"
        style={{
          transform: `translateY(calc(${-(position + 10)} * 1lh))`,
          transition: reduced
            ? "none"
            : "transform 0.45s cubic-bezier(0.34, 1.25, 0.64, 1)",
        }}
      >
        {strip.map((d, i) => (
          <span key={i} className="block" style={{ height: "1lh" }}>
            {d}
          </span>
        ))}
      </span>
    </span>
  );
}

