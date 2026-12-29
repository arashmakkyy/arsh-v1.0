import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useRef } from "react";
import { motionTokens } from "../../lib/motion-tokens";
import { MenuFace } from "./parts";
import type { MegaMenuDestination, MegaMenuItem } from "./types";

export interface PanelGeometry {
  x: number;
  width: number;
  height: number;
  caret: number;
}

export function MegaPanel({
  item, direction, geometry, rootWidth, rtl, safeTriangle, onMeasure, onNavigate, onPointerEnter, onPointerLeave,
}: {
  item: MegaMenuItem;
  direction: number;
  geometry: PanelGeometry;
  rootWidth: number;
  rtl: boolean;
  safeTriangle: string | null;
  onMeasure: (value: string, width: number, height: number) => void;
  onNavigate: (destination: MegaMenuDestination) => void;
  onPointerEnter: () => void;
  onPointerLeave: () => void;
}) {
  const reduced = useReducedMotion();
  const faceRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = faceRef.current;
    if (!el) return;
    const report = () => onMeasure(item.value, el.offsetWidth, el.offsetHeight);
    report();
    const observer = new ResizeObserver(report);
    observer.observe(el);
    return () => observer.disconnect();
  }, [item.value, onMeasure, rootWidth]);

  const shift = rtl ? -(rootWidth - geometry.width - geometry.x) : geometry.x;
  const caretShift = rtl
    ? geometry.caret - (geometry.width - 12)
    : geometry.caret;
  const spring = reduced
    ? { duration: 0 }
    : { type: "spring" as const, stiffness: 360, damping: 31, mass: 1 };

  return (
    <>
      {safeTriangle ? (
        <svg aria-hidden="true" className="pointer-events-none absolute inset-0 z-30 h-full w-full overflow-visible">
          <polygon points={safeTriangle} className="fill-accent opacity-[0.12]" />
        </svg>
      ) : null}
      <motion.div
        id={`mm-panel-${item.value}`}
        role="region"
        aria-label={item.label}
        onPointerEnter={onPointerEnter}
        onPointerLeave={onPointerLeave}
        initial={reduced ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.985 }}
        animate={{
          opacity: 1,
          y: 0,
          scale: 1,
          x: shift,
          width: geometry.width,
          height: geometry.height,
        }}
        exit={reduced ? { opacity: 0 } : { opacity: 0, y: -4, scale: 0.99 }}
        transition={{
          ...spring,
          opacity: { duration: reduced ? 0.14 : 0.18, ease: motionTokens.ease.enter },
          y: spring,
          scale: spring,
        }}
        style={{
          insetInlineStart: 0,
          top: "calc(var(--mm-bar-h, 60px) + 10px)",
          transformOrigin: `${geometry.caret + 6}px 0px`,
        }}
        className="absolute z-40"
      >
        <motion.span
          aria-hidden="true"
          initial={{ x: caretShift, rotate: 45 }}
          animate={{ x: caretShift, rotate: 45 }}
          transition={spring}
          style={{ insetInlineStart: 0 }}
          className="absolute -top-[5px] z-10 size-3 rounded-tl-[3px] border-s border-t border-border-subtle bg-surface"
        />
        <div className="relative h-full overflow-hidden rounded-[20px] bg-surface shadow-[0_1px_2px_oklch(0%_0_0/0.04),0_18px_44px_-12px_oklch(0%_0_0/0.14),0_0_0_1px_var(--border-subtle)]">
          <motion.span
            aria-hidden="true"
            animate={{ height: item.footer ? 44 : 0 }}
            transition={spring}
            className="absolute inset-x-0 bottom-0 bg-surface-muted shadow-[inset_0_1px_0_var(--border-subtle)]"
          />
          <AnimatePresence initial={false} custom={direction}>
            <motion.div
              key={item.value}
              ref={faceRef}
              custom={direction}
              initial={
                reduced
                  ? { opacity: 0 }
                  : { opacity: 0, x: 36 * direction, filter: "blur(2px)" }
              }
              animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
              exit={
                reduced
                  ? { opacity: 0 }
                  : { opacity: 0, x: -36 * direction, filter: "blur(2px)" }
              }
              transition={
                reduced
                  ? { duration: 0.14 }
                  : { type: "spring", stiffness: 440, damping: 36, mass: 0.95 }
              }
              style={{ insetInlineStart: 0, maxWidth: Math.max(0, rootWidth - 16) }}
              className="absolute top-0 w-max"
            >
              <MenuFace item={item} onNavigate={onNavigate} />
            </motion.div>
          </AnimatePresence>
        </div>
      </motion.div>
    </>
  );
}
