import { useEffect, useRef, useState } from "react";
import { animate, useReducedMotion } from "motion/react";
import {
  collapsedLayout,
  interpolateLayout,
  type ChordLayout,
} from "./geometry";

/** Springs every arc and ribbon angle from the displayed layout to the target. */
export function useChordLayout(target: ChordLayout, count: number) {
  const reduced = useReducedMotion();
  const [displayed, setDisplayed] = useState<ChordLayout>(() =>
    reduced ? target : collapsedLayout(count),
  );
  const [reveal, setReveal] = useState(reduced ? 1 : 0);
  const currentRef = useRef(displayed);
  const firstRef = useRef(true);
  useEffect(() => {
    if (reduced) {
      currentRef.current = target;
      setDisplayed(target);
      setReveal(1);
      return;
    }
    const from = currentRef.current;
    const controls = animate(0, 1, {
      type: "spring",
      stiffness: 140,
      damping: 26,
      mass: 1,
      delay: firstRef.current ? 0.05 : 0,
      onUpdate: (t) => {
        const next = interpolateLayout(from, target, t);
        currentRef.current = next;
        setDisplayed(next);
        setReveal(Math.min(1, Math.max(0, (t - 0.3) / 0.7)));
      },
    });
    firstRef.current = false;
    return () => controls.stop();
  }, [target, reduced]);
  return { displayed, reveal, reduced };
}

/** Tracks the figure width so the ring redraws at its rendered size. */
export function useFigureWidth(size: number) {
  const ref = useRef<HTMLElement>(null);
  const [width, setWidth] = useState(size);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setWidth(entry!.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return { ref, width };
}
