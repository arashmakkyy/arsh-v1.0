"use client";

import { createContext, useEffect, useMemo, useState } from "react";
import type { Dispatch, ReactNode, SetStateAction } from "react";
import { AnimatePresence, motion, useTransform } from "motion/react";
import type { MotionValue } from "motion/react";
import styles from "./swipe-actions.classes";
import { cn } from "./cn";
import type { SwipeActionsProps } from "./swipe-actions";

type LayerProps = { action: SwipeAction; side: Side; rank: number; count: number; coverRank: number | null; x: MotionValue<number>; cover: MotionValue<number>; onPress: () => void };

export interface SwipeAction {
  label: string;
  icon: ReactNode;
  /** Fill of the revealed action. Pair `danger` with a label that names the destructive result. */
  tone?: "neutral" | "accent" | "danger";
  /** Runs for a full swipe, a tap on the revealed action, or the More actions menu. Remove the item here unless `keepRow` is set. */
  onSelect: () => void;
  /** The row springs home after the action instead of sliding away and collapsing, for actions such as Mark as unread. */
  keepRow?: boolean;
}

export type Side = "leading" | "trailing";

export type Group = { openId: string | null; setOpenId: Dispatch<SetStateAction<string | null>>; rows: Map<string, HTMLElement> };

export type Drag = { pointer: number; type: string; startX: number; startY: number; origin: number; locked: "x" | "y" | null; samples: [number, number][] };

/** Width of one action while a row rests open. */
export const ACTION = 76;

/** Movement before a press is read as a swipe or handed to the page as a scroll. */
export const SLOP = 8;

/** Seconds of travel projected from the release velocity, roughly a 0.99 deceleration rate. */
export const PROJECTION = .1;

/** Release speed in px/s that counts as a flick. */
export const FLICK = 900;

export const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

/** Past its last stop the row still follows, but every pixel costs more, like pulling against elastic. */
export const rubberBand = (overshoot: number, dimension: number) => (1 - 1 / (overshoot * .55 / dimension + 1)) * dimension;

export const GroupContext = createContext<Group>({ openId: null, setOpenId: () => {}, rows: new Map() });

export function SwipeActions({ label, children, className }: SwipeActionsProps) {
  const [openId, setOpenId] = useState<string | null>(null);
  const [rows] = useState(() => new Map<string, HTMLElement>());
  useEffect(() => {
    if (!openId) return;
    const onPointerDown = (event: PointerEvent) => { const row = rows.get(openId); if (row && event.target instanceof Node && row.contains(event.target)) return; setOpenId(null); };
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === "Escape") setOpenId(null); };
    document.addEventListener("pointerdown", onPointerDown, true);
    document.addEventListener("keydown", onKeyDown);
    return () => { document.removeEventListener("pointerdown", onPointerDown, true); document.removeEventListener("keydown", onKeyDown); };
  }, [openId, rows]);
  const group = useMemo(() => ({ openId, setOpenId, rows }), [openId, rows]);
  return <GroupContext.Provider value={group}>
    <div className={cn(styles.surface, className)}>
      <ul role="list" aria-label={label} tabIndex={-1} className={styles.list}>
        <AnimatePresence initial={false}>{children}</AnimatePresence>
      </ul>
    </div>
  </GroupContext.Provider>;
}

export function velocityOf(samples: [number, number][]) {
  const last = samples[samples.length - 1];
  if (!last) return 0;
  const first = samples.find(sample => last[0] - sample[0] <= 80) ?? last;
  const elapsed = (last[0] - first[0]) / 1000;
  return elapsed > 0 ? (last[1] - first[1]) / elapsed : 0;
}

/**
 * One revealed action. Rank 0 sits against the content and the highest rank at the row's outer edge. Every layer spans the full row and slides in by
 * transform only, so the actions share the revealed space evenly, widen together past the resting width, and the covering action can stretch across the row.
 */
export function ActionLayer({ action, side, rank, count, coverRank, x, cover, onPress }: LayerProps) {
  const direction = side === "leading" ? 1 : -1;
  const segment = useTransform(x, value => Math.max(0, value * direction) / count);
  // Distance from the row's outer edge to this layer's inner edge.
  const inset = useTransform([x, cover], ([value = 0, progress = 0]: number[]) => {
    const revealed = Math.max(0, value * direction), base = (count - rank) * revealed / count;
    if (coverRank === rank) return base + progress * (revealed - base);
    if (coverRank !== null && rank > coverRank) return base * (1 - progress);
    return base;
  });
  const shift = useTransform(inset, value => direction * value);
  // The glyph rides the centre of its share, then hugs the content edge while this action covers the row.
  const glyphX = useTransform([segment, cover], ([share = 0, progress = 0]: number[]) => -direction * (coverRank === rank ? share / 2 + progress * (ACTION / 2 - share / 2) : share / 2));
  const iconReveal = useTransform([segment, cover], ([share = 0, progress = 0]: number[]) => {
    const own = clamp01((share - ACTION * .25) / (ACTION * .55));
    if (coverRank === rank) return Math.max(own, progress);
    return coverRank === null ? own : own * (1 - progress);
  });
  const labelReveal = useTransform([segment, cover], ([share = 0, progress = 0]: number[]) => {
    const own = clamp01((share - ACTION * .72) / (ACTION * .24));
    if (coverRank === rank) return Math.max(own, progress);
    return coverRank === null ? own : own * (1 - progress);
  });
  const iconScale = useTransform(iconReveal, value => .6 + .4 * value);
  // The menu button is the accessible path, so the revealed copy stays out of the tab order and the accessibility tree.
  return <motion.button type="button" tabIndex={-1} aria-hidden="true" className={styles.layer} data-side={side} data-tone={action.tone ?? "neutral"} style={{ x: shift, zIndex: rank + 1 }} onClick={onPress}>
    <motion.span className={styles.anchor} style={{ x: glyphX }}>
      <span className={styles.glyph}>
        <motion.span className={styles.icon} style={{ opacity: iconReveal, scale: iconScale }}>{action.icon}</motion.span>
        <motion.span className={styles.label} style={{ opacity: labelReveal }}>{action.label}</motion.span>
      </span>
    </motion.span>
  </motion.button>;
}
