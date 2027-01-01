import { useEffect, useRef, useState } from "react";
import { animate, useReducedMotion } from "motion/react";
import { motionTokens } from "./motion";

/** Number that springs between values; settles on the exact formatted text. */
export function AnimatedNumber({
  value,
  format,
}: {
  value: number;
  format: (value: number) => string;
}) {
  const reduced = useReducedMotion();
  const [display, setDisplay] = useState(value);
  const previous = useRef(value);
  useEffect(() => {
    if (previous.current === value) return;
    const from = previous.current;
    previous.current = value;
    if (reduced) {
      setDisplay(value);
      return;
    }
    const controls = animate(from, value, {
      ...motionTokens.spring.smooth,
      onUpdate: setDisplay,
      onComplete: () => setDisplay(value),
    });
    return () => controls.stop();
  }, [value, reduced]);
  return <>{format(display)}</>;
}
