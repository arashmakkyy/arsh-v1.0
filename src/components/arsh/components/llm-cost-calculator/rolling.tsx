import { useEffect, useRef } from "react";
import { animate, useReducedMotion } from "motion/react";

/**
 * A price that counts to its new value over 240ms on an ease-out, written
 * straight to the text node so a drag rolls every figure without re-rendering.
 * The settled value is also the accessible one via the row/status labels, so
 * the rolling node itself is hidden from assistive tech by the caller.
 */
export function CountUp({
  value,
  format,
  className,
}: {
  value: number;
  format: (value: number) => string;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const shown = useRef(value);
  const reduced = useReducedMotion();

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const from = shown.current;
    if (reduced || from === value) {
      shown.current = value;
      node.textContent = format(value);
      return;
    }
    const controls = animate(from, value, {
      duration: 0.24,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => {
        shown.current = latest;
        node.textContent = format(latest);
      },
      onComplete: () => {
        shown.current = value;
        node.textContent = format(value);
      },
    });
    return () => controls.stop();
  }, [value, format, reduced]);

  return (
    <span ref={ref} className={className}>
      {format(value)}
    </span>
  );
}

/**
 * Slider readout whose digits roll on a vertical reel as stops change.
 * Latin digits stay bidi-isolated so the figure reads correctly in RTL.
 */
export function DigitReel({ text, className }: { text: string; className?: string }) {
  const reduced = useReducedMotion();
  return (
    <bdi dir="ltr" aria-hidden="true" className={`inline-flex tabular-nums ${className ?? ""}`}>
      {[...text].map((char, index) =>
        /\d/.test(char) ? (
          <span key={index} className="relative inline-block h-[1em] w-[1ch] overflow-hidden">
            <span
              className="flex flex-col"
              style={{
                transform: `translateY(-${Number(char)}em)`,
                transition: reduced ? "none" : "transform 240ms cubic-bezier(0.22, 1, 0.36, 1)",
              }}
            >
              {Array.from({ length: 10 }, (_, digit) => (
                <span key={digit} className="h-[1em] leading-[1em]">
                  {digit}
                </span>
              ))}
            </span>
          </span>
        ) : (
          <span key={index}>{char}</span>
        ),
      )}
    </bdi>
  );
}
