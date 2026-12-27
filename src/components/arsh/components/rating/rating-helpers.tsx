"use client";

import { useEffect, useRef } from "react";
import { Star } from "lucide-react";
import { AnimatePresence, animate, motion, useMotionValue, useTransform } from "motion/react";
import type { Variants } from "motion/react";
import { motionTokens } from "./motion";
import styles from "./rating.classes";

interface GlyphProps { fill: number; kept: number; delay: number; soft: boolean; pressed: boolean; pop: { key: number; delay: number } | null; reduced: boolean }

export const defaultWords = ["Poor", "Fair", "Good", "Great", "Excellent"] as const;

/** spring.snappy in physical terms. Time-defined springs drop initial velocity, and a pop is nothing but velocity. */
export const snappyRoot = (2 * Math.PI) / (motionTokens.spring.snappy.visualDuration * 1.2);

export const popSpring = { type: "spring", stiffness: snappyRoot ** 2, damping: 2 * (1 - motionTokens.spring.snappy.bounce) * snappyRoot, mass: 1 } as const;

/** Scale per second handed to a resting star: it peaks near 1.18, then the spring settles it back to 1. */
export const popVelocity = 9;

/** Commits closer together than this pop only the chosen star, so held arrow keys stay calm. */
export const waveGap = 260;

export const still = { duration: 0 } as const;

/** Changed words roll in the direction the value moved; unchanged words stay put. */
export const wordMotion: Variants = {
  enter: (direction: number) => ({ opacity: 0, y: `${direction * .3}em`, filter: `blur(${motionTokens.blur.soft}px)` }),
  center: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: motionTokens.duration.standard, ease: [...motionTokens.ease.enter] } },
  exit: (direction: number) => ({ opacity: 0, y: `${direction * -.25}em`, filter: `blur(${motionTokens.blur.subtle}px)`, transition: { duration: motionTokens.duration.instant, ease: [...motionTokens.ease.standard] } }),
};

export function RollingText({ text, direction, reduced }: { text: string; direction: number; reduced: boolean }) {
  const words = text.split(/(\s+)/);
  return <span className={styles.roll}>
    <span className={styles.srOnly}>{text}</span>
    <span aria-hidden="true"><AnimatePresence mode="popLayout" initial={false} custom={direction}>
      {words.map((word, index) => <motion.span key={`${index}:${word}`} className={styles.word} custom={direction} variants={wordMotion} initial={reduced ? false : "enter"} animate="center" exit={reduced ? undefined : "exit"}>{word}</motion.span>)}
    </AnimatePresence></span>
  </span>;
}

export const clip = (fraction: number) => `inset(0 ${Math.min(100, Math.max(0, (1 - fraction) * 100))}% 0 0)`;

/** One star in three layers: the empty outline, a faint mark of the committed value, and the live fill that sweeps left to right. */
export function StarGlyph({ fill, kept, delay, soft, pressed, pop, reduced }: GlyphProps) {
  const fillValue = useMotionValue(fill);
  const keptValue = useMotionValue(kept);
  const scale = useMotionValue(1);
  const fillClip = useTransform(fillValue, clip);
  const keptClip = useTransform(keptValue, clip);
  const targets = useRef({ fill, kept, pop: pop?.key });
  useEffect(() => {
    if (targets.current.fill === fill) return;
    targets.current.fill = fill;
    animate(fillValue, fill, reduced ? still : { ...motionTokens.spring.snappy, delay });
  }, [fill, delay, reduced, fillValue]);
  useEffect(() => {
    if (targets.current.kept === kept) return;
    targets.current.kept = kept;
    animate(keptValue, kept, reduced ? still : motionTokens.spring.smooth);
  }, [kept, reduced, keptValue]);
  const popKey = pop?.key;
  const popDelay = pop?.delay ?? 0;
  useEffect(() => {
    if (popKey === undefined || targets.current.pop === popKey) return;
    targets.current.pop = popKey;
    if (!reduced) animate(scale, 1, { ...popSpring, velocity: popVelocity, delay: popDelay });
  }, [popKey, popDelay, reduced, scale]);
  return <motion.span className={styles.lift} initial={false} animate={{ scale: pressed && !reduced ? .86 : soft ? .9 : 1 }} transition={reduced ? still : motionTokens.spring.snappy} aria-hidden="true">
    <motion.span className={styles.pop} style={{ scale }}>
      <span className={styles.base}><Star strokeWidth={1.75} /></span>
      <motion.span className={styles.kept} style={{ clipPath: keptClip }}><Star strokeWidth={1.75} /></motion.span>
      <motion.span className={styles.fill} style={{ clipPath: fillClip }}><Star strokeWidth={1.75} /></motion.span>
    </motion.span>
  </motion.span>;
}
