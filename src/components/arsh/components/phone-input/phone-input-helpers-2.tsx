"use client";

import { AnimatePresence, motion } from "motion/react";
import { motionTokens } from "./motion";
import styles from "./phone-input.classes";
import { blur, enterEase, useReducedFlag } from "./phone-input-helpers";
import type { PhoneCountry } from "./phone-input-helpers";

export function MessageRow({ id, text, tone }: { id: string; text: string; tone: "hint" | "error" }) {
  const reduced = useReducedFlag();
  return <motion.span className={styles.messageSlot} initial={reduced ? false : { height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }}
    exit={{ height: 0, opacity: 0, transition: reduced ? { duration: 0 } : { height: motionTokens.spring.smooth, opacity: { duration: motionTokens.duration.instant } } }}
    transition={reduced ? { duration: 0 } : { height: motionTokens.spring.smooth, opacity: { duration: motionTokens.duration.fast } }}>
    <AnimatePresence initial={false} mode="popLayout">
      <motion.span key={text} id={id} className={tone === "error" ? styles.error : styles.hint} role={tone === "error" ? "alert" : undefined}
        initial={reduced ? { opacity: 0 } : { opacity: 0, y: "0.35em", filter: `blur(${blur.soft}px)` }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
        exit={{ opacity: 0, transition: { duration: motionTokens.duration.instant } }} transition={{ duration: reduced ? .12 : motionTokens.duration.standard, ease: enterEase }}>{text}</motion.span>
    </AnimatePresence>
  </motion.span>;
}

export type Row = { key: string; entry: PhoneCountry };

export type Section = { key: string; label?: string; rows: Row[] };
