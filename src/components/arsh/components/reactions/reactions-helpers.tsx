"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { KeyboardEvent as ReactKeyboardEvent } from "react";
import { AnimatePresence, animate, motion, useMotionValue } from "motion/react";
import type { TargetAndTransition } from "motion/react";
import { Check } from "lucide-react";
import { motionTokens } from "./motion";
import styles from "./reactions.classes";
import type { ReactionOption } from "./reactions";

export const enter = [...motionTokens.ease.enter] as [number, number, number, number];

export const standard = [...motionTokens.ease.standard] as [number, number, number, number];

export const blur = (px: number) => `blur(${px}px)`;

export const rest: TargetAndTransition = { opacity: 1, scale: 1, y: 0, filter: blur(0) };

export const fadeIn: TargetAndTransition = { opacity: 0 };

export const fadeOut: TargetAndTransition = { opacity: 0, transition: { duration: motionTokens.duration.instant } };

export const iconIn: TargetAndTransition = { opacity: 0, scale: .6, filter: blur(motionTokens.blur.subtle) };

export const iconEnter = { ...motionTokens.spring.snappy, opacity: { duration: motionTokens.duration.fast, ease: enter }, filter: { duration: motionTokens.duration.fast, ease: enter } };

export const textIn: TargetAndTransition = { opacity: 0, y: "0.3em", filter: blur(motionTokens.blur.soft) };

export const textOut: TargetAndTransition = { opacity: 0, y: "-0.3em", filter: blur(motionTokens.blur.subtle), transition: { duration: motionTokens.duration.fast, ease: standard } };

/** The tray of every option. A shared highlight glides to the hovered or focused option, and a caption names it, so an icon never has to explain itself. */
export function Picker({ options, reacted, reduced, onPick }: { options: ReactionOption[]; reacted: Set<string>; reduced: boolean; onPick: (id: string) => void }) {
  const [focusIndex, setFocusIndex] = useState(0);
  const [hovered, setHovered] = useState<number | null>(null);
  const active = Math.min(hovered ?? focusIndex, options.length - 1);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const x = useMotionValue(0);
  const placed = useRef(false);
  /** Arrow keys land the highlight instantly; only the pointer glides it. */
  const keyNav = useRef(false);
  useLayoutEffect(() => {
    const target = buttons.current[active]?.offsetLeft ?? 0;
    if (!placed.current || reduced || keyNav.current) { placed.current = true; x.jump(target); return; }
    // A new target retargets the running spring and keeps its velocity, so a fast sweep glides instead of stepping.
    animate(x, target, motionTokens.spring.morph);
  }, [active, reduced, x]);
  useEffect(() => () => x.stop(), [x]);

  function onKeyDown(event: ReactKeyboardEvent<HTMLDivElement>) {
    const steps: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
    const count = options.length;
    const next = event.key in steps ? (focusIndex + steps[event.key]! + count) % count : event.key === "Home" ? 0 : event.key === "End" ? count - 1 : -1;
    if (next < 0) return;
    event.preventDefault();
    keyNav.current = true;
    setHovered(null);
    setFocusIndex(next);
    buttons.current[next]?.focus();
  }

  const option = options[active];
  const chosen = option ? reacted.has(option.id) : false;
  return <>
    <div className={styles.options} role="toolbar" aria-label="Reactions" aria-orientation="horizontal" onKeyDown={onKeyDown} onPointerLeave={() => setHovered(null)}>
      <motion.span className={styles.highlight} style={{ x }} aria-hidden="true" />
      {options.map((item, index) => {
        const Icon = item.icon;
        const lit = index === active;
        return <motion.button key={item.id} ref={node => { buttons.current[index] = node; }} type="button" className={styles.option} aria-label={item.label} aria-pressed={reacted.has(item.id)} tabIndex={index === focusIndex ? 0 : -1}
          onFocus={() => setFocusIndex(index)} onPointerMove={event => { keyNav.current = false; if (event.pointerType === "mouse" && hovered !== index) setHovered(index); }} onClick={() => onPick(item.id)}
          initial={reduced ? fadeIn : iconIn} animate={rest} transition={reduced ? { duration: motionTokens.duration.fast } : { ...iconEnter, delay: .04 + index * motionTokens.stagger.item, opacity: { ...iconEnter.opacity, delay: .04 + index * motionTokens.stagger.item }, filter: { ...iconEnter.filter, delay: .04 + index * motionTokens.stagger.item } }}>
          <motion.span className={styles.optionIcon} animate={{ scale: lit && !reduced ? 1.14 : 1, y: lit && !reduced ? -1 : 0 }} transition={motionTokens.spring.snappy}><Icon size={20} strokeWidth={1.75} aria-hidden="true" /></motion.span>
        </motion.button>;
      })}
    </div>
    <div className={styles.caption} aria-hidden="true">
      <AnimatePresence mode="popLayout" initial={false}>
        {option && <motion.span key={`${option.id}:${chosen}`} className={styles.captionText} initial={reduced ? fadeIn : textIn} animate={rest} exit={reduced ? fadeOut : textOut} transition={{ duration: reduced ? motionTokens.duration.fast : motionTokens.duration.standard, ease: enter }}>
          {chosen && <Check size={12} strokeWidth={2} />}{option.label}
        </motion.span>}
      </AnimatePresence>
    </div>
  </>;
}
