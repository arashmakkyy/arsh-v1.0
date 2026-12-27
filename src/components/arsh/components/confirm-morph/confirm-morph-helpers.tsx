"use client";

import { useLayoutEffect, useRef, useSyncExternalStore } from "react";
import type { ReactNode } from "react";
import { AnimatePresence, motion, useIsPresent, useReducedMotion } from "motion/react";
import type { MotionValue, Transition, Variants } from "motion/react";
import { motionTokens } from "./motion";
import styles from "./confirm-morph.classes";
import { cn } from "./cn";

/** Where the control is in its life: resting, asking, working, finished, or failed. */
export type ConfirmMorphState = "idle" | "confirming" | "pending" | "done" | "error";

/** How the question is answered: a press, a press held until the fill completes, or a press followed by a short countdown. */
export type ConfirmMorphMode = "press" | "hold" | "countdown";

/** A press this soon after the question appears is the tail of the press that opened it, not an answer. */
export const ARM_MS = 280;

export const { blur } = motionTokens;

export type Bezier = [number, number, number, number];

export const enter = [...motionTokens.ease.enter] as Bezier;

export const standard = [...motionTokens.ease.standard] as Bezier;

/** Duration springs restated as stiffness and damping, so a retarget mid-flight keeps the velocity it already has. */
export const physical = ({ visualDuration, bounce }: { visualDuration: number; bounce: number }): Transition => {
  const root = 2 * Math.PI / (visualDuration * 1.2);
  return { type: "spring", stiffness: root * root, damping: 2 * (1 - bounce) * root, mass: 1 };
};

/** Short, critically damped width springs: the pill reaches the new face in under 300ms and never overshoots. Shrinking is a touch faster. */
export const GROW = physical({ visualDuration: .28, bounce: 0 }), SHRINK = physical({ visualDuration: .24, bounce: 0 });

export const subscribe = () => () => {};

export function useReducedFlag() {
  const hydrated = useSyncExternalStore(subscribe, () => true, () => false);
  return !!useReducedMotion() && hydrated;
}

/*
 * Faces never move and never scale: each one sits at its natural width against the pill's leading edge, so the baseline stays
 * put and the pill's clip reveals it as the width springs. One crossfade per change: the old face is gone in 100ms, the new one
 * arrives as a whole (no stagger chain) right behind it, clearing a 2px blur.
 */
export const faceVariants: Variants = {
  hidden: { opacity: 1 },
  shown: { opacity: 1 },
  gone: { opacity: 0, filter: `blur(${blur.subtle}px)`, transition: { duration: motionTokens.duration.instant, ease: standard } },
};

export const partVariants: Variants = {
  hidden: { opacity: 0, filter: `blur(${blur.subtle}px)` },
  shown: { opacity: 1, filter: "blur(0px)", transition: { duration: .18, ease: enter, delay: .03 } },
};

export const reducedFace: Variants = { hidden: { opacity: 0 }, shown: { opacity: 1, transition: { duration: motionTokens.duration.instant } }, gone: { opacity: 0, transition: { duration: .08 } } };

export const reducedPart: Variants = { hidden: { opacity: 1 }, shown: { opacity: 1 } };

export type FaceKey = ConfirmMorphState | "counting";

export function Face({ id, reduced, onSize, children, labelledBy }: { id: FaceKey; reduced: boolean; onSize: (id: FaceKey, width: number) => void; children: ReactNode; labelledBy?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const present = useIsPresent();
  useLayoutEffect(() => {
    const node = ref.current;
    if (!node || !present) return;
    // Fractional widths, so the spring lands exactly where the pill's natural width is and the hand back to auto is seamless.
    // The pill shrinks a little while pressed; divide that out so a face mounted mid press still reports its true width.
    const report = () => {
      const surface = node.parentElement;
      const transform = surface ? getComputedStyle(surface).transform : "none";
      const scale = transform && transform !== "none" ? new DOMMatrixReadOnly(transform).a || 1 : 1;
      onSize(id, node.getBoundingClientRect().width / scale);
    };
    report();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(report);
    observer.observe(node);
    return () => observer.disconnect();
  }, [id, onSize, present]);
  return <motion.div ref={ref} className={styles.face} data-face={id} role={labelledBy ? "group" : undefined} aria-labelledby={labelledBy}
    variants={reduced ? reducedFace : faceVariants} initial="hidden" animate="shown" exit="gone" inert={!present || undefined}>{children}</motion.div>;
}

export function Part({ reduced, className, children }: { reduced: boolean; className?: string; children: ReactNode }) {
  return <motion.span className={cn(styles.part, className)} variants={reduced ? reducedPart : partVariants}>{children}</motion.span>;
}

/** A success disc that pops in with a tick drawing across it, the moment the action lands. */
export function Check({ reduced }: { reduced: boolean }) {
  return <svg className={styles.check} viewBox="0 0 18 18" fill="none" aria-hidden="true">
    <motion.circle className={styles.checkDisc} cx="9" cy="9" r="8" style={{ transformOrigin: "9px 9px" }}
      initial={reduced ? false : { scale: .7, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ scale: physical(motionTokens.spring.snappy), opacity: { duration: motionTokens.duration.instant } }} />
    <motion.path className={styles.checkTick} d="M5.6 9.3 7.8 11.4 12.4 6.7" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"
      initial={reduced ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: motionTokens.duration.standard, ease: enter, delay: .06 }} />
  </svg>;
}

/** A ring that drains with the countdown. */
export function Ring({ progress }: { progress: MotionValue<number> }) {
  return <svg className={styles.ring} viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <circle className={styles.ringTrack} cx="8" cy="8" r="6.25" strokeWidth="1.75" />
    <motion.circle className={styles.ringFill} cx="8" cy="8" r="6.25" strokeWidth="1.75" strokeLinecap="round" style={{ pathLength: progress, rotate: -90, transformOrigin: "8px 8px" }} />
  </svg>;
}

/** Seconds that swap in place: the old digit fades up and out, the new one rises in, on tabular figures so the width holds. */
export function Seconds({ value, reduced }: { value: number; reduced: boolean }) {
  return <span className={styles.seconds}>
    <AnimatePresence initial={false} mode="popLayout">
      <motion.span key={value} className={styles.digit}
        initial={reduced ? { opacity: 0 } : { opacity: 0, y: 4, filter: `blur(${blur.subtle}px)` }}
        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
        exit={reduced ? { opacity: 0 } : { opacity: 0, y: -4, filter: `blur(${blur.subtle}px)` }}
        transition={{ duration: motionTokens.duration.fast, ease: enter }}>{value}</motion.span>
    </AnimatePresence>
  </span>;
}
