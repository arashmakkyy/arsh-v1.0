import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useLayoutEffect, useRef, useState } from "react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";
import { RING, type FaceMetrics } from "./face";

export const MORPH = { type: "spring", stiffness: 420, damping: 30, mass: 0.9 } as const;

export function CounterChip({
  overflow,
  metrics,
  dirSign,
  x,
  zIndex,
}: {
  overflow: number;
  metrics: FaceMetrics;
  dirSign: number;
  x: number;
  zIndex: number;
}) {
  const reduced = useReducedMotion();
  const prev = useRef(overflow);
  const direction = overflow >= prev.current ? 1 : -1;
  useLayoutEffect(() => {
    prev.current = overflow;
  }, [overflow]);
  return (
    <motion.span
      aria-hidden="true"
      className="absolute top-0 flex items-center justify-center rounded-full bg-surface-muted font-medium text-secondary"
      style={{
        insetInlineStart: 0,
        width: metrics.size,
        height: metrics.size,
        fontSize: metrics.size * 0.34,
        zIndex,
        boxShadow: `${RING}, inset 0 0 0 1px var(--border)`,
      }}
      initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.4, x }}
      animate={{ opacity: 1, scale: 1, x }}
      exit={{ opacity: 0, scale: 0.4, transition: { duration: 0.16 } }}
      transition={pickTransition(reduced, {
        x: motionTokens.spring.smooth,
        scale: MORPH,
        opacity: { duration: 0.18 },
      })}
    >
      <span
        className="relative block overflow-hidden"
        style={{ transform: `translateX(${dirSign * metrics.size * 0.17}px)` }}
      >
        <AnimatePresence initial={false} mode="popLayout">
          <motion.span
            key={overflow}
            className="block leading-none"
            initial={reduced ? { opacity: 0 } : { y: direction * 12, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={reduced ? { opacity: 0 } : { y: direction * -12, opacity: 0 }}
            transition={pickTransition(reduced, {
              duration: 0.22,
              ease: motionTokens.ease.standard,
            })}
          >
            <bdi dir="ltr">+{overflow}</bdi>
          </motion.span>
        </AnimatePresence>
      </span>
    </motion.span>
  );
}

export function HoverLabel({
  title,
  detail,
  center,
  reserved,
  dirSign,
}: {
  title: string;
  detail: string;
  center: number;
  reserved: number;
  dirSign: number;
}) {
  const reduced = useReducedMotion();
  const innerRef = useRef<HTMLSpanElement>(null);
  const [width, setWidth] = useState<number | null>(null);
  useLayoutEffect(() => {
    if (innerRef.current) setWidth(innerRef.current.offsetWidth);
  }, [title, detail]);
  const w = width ?? 0;
  // The label is anchored at inline-start; convert the physical center to a translate.
  const x = dirSign > 0 ? center - w / 2 : center + w / 2 - reserved;
  return (
    <motion.span
      aria-hidden="true"
      className="pointer-events-none absolute top-full z-20 mt-2 flex h-[26px] items-center overflow-hidden rounded-full bg-foreground text-xs whitespace-nowrap text-background shadow-[0_8px_24px_-8px_rgb(0_0_0/0.1),0_1px_3px_rgb(0_0_0/0.035)]"
      style={{ insetInlineStart: 0 }}
      initial={{ opacity: 0, y: reduced ? 0 : -3 }}
      animate={{ opacity: 1, y: 0, x, width: width ?? undefined }}
      exit={{ opacity: 0, y: reduced ? 0 : -3, transition: { duration: 0.14 } }}
      transition={pickTransition(reduced, MORPH)}
    >
      <span ref={innerRef} dir="ltr" className="flex shrink-0 items-center gap-1.5 px-2.5">
        <AnimatePresence initial={false} mode="popLayout">
          <motion.span
            key={title + detail}
            className="flex items-center gap-1.5"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduced ? 0 : 0.14 }}
          >
            <bdi dir="ltr" className="font-medium">
              {title}
            </bdi>
            <span aria-hidden="true" className="opacity-40">
              ·
            </span>
            <span className="opacity-[0.62]">{detail}</span>
          </motion.span>
        </AnimatePresence>
      </span>
    </motion.span>
  );
}
