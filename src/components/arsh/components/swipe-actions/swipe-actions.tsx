"use client";

import { useContext, useEffect, useEffectEvent, useId, useRef, useState } from "react";
import type { MouseEvent as ReactMouseEvent, PointerEvent as ReactPointerEvent, ReactNode } from "react";
import * as Menu from "@radix-ui/react-dropdown-menu";
import { animate, motion, useIsPresent, useMotionValue, useReducedMotion } from "motion/react";
import type { AnimationPlaybackControls } from "motion/react";
import { MoreHorizontal } from "lucide-react";
import { motionTokens } from "./motion";
import styles from "./swipe-actions.classes";
import { cn } from "./cn";
import { SwipeActionsView } from "./swipe-actions-view";
import { ACTION, ActionLayer, FLICK, GroupContext, PROJECTION, SLOP, SwipeActions, rubberBand, velocityOf } from "./swipe-actions-helpers";
import type { Drag, Side, SwipeAction } from "./swipe-actions-helpers";
export { SwipeActions } from "./swipe-actions-helpers";
export type { SwipeAction } from "./swipe-actions-helpers";

/**
 * A list whose rows reveal actions on a horizontal swipe, the way a mail inbox does. Use it for short lists where people triage items quickly.
 * Only one row stays open at a time; touching anywhere else or pressing Escape puts it away. Every row also has a More actions menu with the same
 * actions, so keyboard and screen reader users never need the gesture.
 */
export interface SwipeActionsProps { label: string; children: ReactNode; className?: string }

/** One row. `leading` actions sit under the left edge and `trailing` actions under the right; the outermost action on each side commits on a full swipe. */
export interface SwipeActionsRowProps {
  /** Names the row in its menu button, for example the message subject. */
  label: string;
  leading?: SwipeAction[];
  trailing?: SwipeAction[];
  /** Lets a long swipe commit the outermost action without a tap. On by default. */
  fullSwipe?: boolean;
  children: ReactNode;
  className?: string;
}

const sideOf = (value: number): Side | null => value > 0 ? "leading" : value < 0 ? "trailing" : null;

export function SwipeActionsRow({ label, leading = [], trailing = [], fullSwipe = true, children, className }: SwipeActionsRowProps) {
  const { openId, setOpenId, rows } = useContext(GroupContext);
  const id = useId();
  const reduced = useReducedMotion() ?? false;
  const present = useIsPresent();
  const rowRef = useRef<HTMLLIElement>(null);
  const x = useMotionValue(0);
  const cover = useMotionValue(0);
  const [covering, setCovering] = useState<{ side: Side; index: number } | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const width = useRef(0);
  const drag = useRef<Drag | null>(null);
  const travel = useRef<AnimationPlaybackControls | null>(null);
  const stretch = useRef<AnimationPlaybackControls | null>(null);
  const armed = useRef(false);
  const leaving = useRef(false);
  const swallowClick = useRef(false);
  const focusNeighbour = useRef(false);
  const restoreTimer = useRef(0);

  const actionsOf = (side: Side) => side === "leading" ? leading : trailing;
  const openWidth = (side: Side) => actionsOf(side).length * ACTION;
  const outermost = (side: Side) => side === "leading" ? 0 : trailing.length - 1;
  const canCommit = (side: Side) => fullSwipe && actionsOf(side).length > 0;
  const threshold = (side: Side) => Math.max(openWidth(side) + 48, width.current * .56);

  function stretchTo(value: number) {
    stretch.current?.stop();
    if (reduced) { cover.jump(value); return; }
    stretch.current = animate(cover, value, motionTokens.spring.morph);
  }

  /** Springs the row to a stop, carrying the release velocity. Travel snaps instantly with reduced motion. */
  function settle(target: number, velocity = 0) {
    if (armed.current || (target !== 0 && cover.get() !== 0)) stretchTo(0);
    armed.current = false;
    const from = x.get();
    const home = () => { if (target === 0) { stretch.current?.stop(); cover.jump(0); } };
    if (reduced) { x.jump(target); home(); }
    else {
      // Heading home, the spring may not carry the row past zero, or the opposite actions would flash.
      const toward = target === 0 && Math.sign(velocity) === -Math.sign(from);
      const launch = toward ? Math.sign(velocity) * Math.min(Math.abs(velocity), Math.abs(from) * 12) : velocity;
      travel.current = animate(x, target, { ...(target === 0 ? motionTokens.spring.smooth : motionTokens.spring.snappy), velocity: launch, onComplete: home });
    }
    if (target === 0) setOpenId(current => current === id ? null : current);
    else setOpenId(id);
  }

  /** The chosen action stretches over the whole row while the row leaves in its direction; the list then closes the gap. */
  function commit(side: Side, index: number, velocity = 0) {
    const action = actionsOf(side)[index];
    if (!action || leaving.current) return;
    const direction = side === "leading" ? 1 : -1;
    armed.current = false;
    setCovering({ side, index });
    stretchTo(1);
    if (action.keepRow) { action.onSelect(); settle(0, velocity); return; }
    leaving.current = true;
    const row = rowRef.current;
    if (row) row.dataset.removing = "";
    travel.current?.stop();
    const end = direction * (width.current + 2);
    if (reduced) x.jump(end);
    else travel.current = animate(x, end, { ...motionTokens.spring.smooth, velocity: Math.sign(velocity) === direction ? velocity : 0 });
    setOpenId(current => current === id ? null : current);
    action.onSelect();
    // A list that keeps the item gets its row back instead of an empty band of colour.
    window.clearTimeout(restoreTimer.current);
    restoreTimer.current = window.setTimeout(() => { if (!leaving.current) return; leaving.current = false; if (row) delete row.dataset.removing; settle(0); }, 1400);
  }

  function arm(value: number, pointerType: string) {
    const side = sideOf(value);
    const limit = side ? threshold(side) : Infinity;
    const next = !!side && canCommit(side) && Math.abs(value) > (armed.current ? limit - 20 : limit);
    if (next === armed.current || !side) { if (!side && armed.current) { armed.current = false; stretchTo(0); } return; }
    armed.current = next;
    if (next) {
      setCovering({ side, index: outermost(side) });
      if (pointerType === "touch") navigator.vibrate?.(8);
    }
    stretchTo(next ? 1 : 0);
  }

  function constrain(raw: number) {
    const side = sideOf(raw);
    if (!side) return 0;
    const dimension = width.current || 320;
    const limit = actionsOf(side).length === 0 ? 0 : canCommit(side) ? dimension : openWidth(side);
    const distance = Math.abs(raw);
    return Math.sign(raw) * (distance <= limit ? distance : limit + rubberBand(distance - limit, dimension));
  }

  function release(velocity: number) {
    const value = x.get(), side = sideOf(value);
    if (!side || actionsOf(side).length === 0) { settle(0, velocity); return; }
    const direction = side === "leading" ? 1 : -1;
    const distance = Math.abs(value), outward = velocity * direction, open = openWidth(side);
    const projected = distance + outward * PROJECTION;
    const flung = distance > open && outward > FLICK && projected > threshold(side);
    // A flick back toward home cancels an armed full swipe.
    if (canCommit(side) && ((armed.current && outward > -FLICK) || flung)) { commit(side, outermost(side), velocity); return; }
    settle(projected > open / 2 ? direction * open : 0, velocity);
  }

  function onPointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    swallowClick.current = false;
    if (leaving.current || !event.isPrimary || (event.pointerType === "mouse" && event.button !== 0)) return;
    // Catch the row mid-flight: the next move retargets from wherever it is now.
    travel.current?.stop();
    drag.current = { pointer: event.pointerId, type: event.pointerType, startX: event.clientX, startY: event.clientY, origin: x.get(), locked: null, samples: [[event.timeStamp, event.clientX]] };
  }

  function onPointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    const current = drag.current;
    if (!current || current.pointer !== event.pointerId || current.locked === "y") return;
    if (!current.locked) {
      const dx = event.clientX - current.startX, dy = event.clientY - current.startY;
      if (Math.hypot(dx, dy) < SLOP) return;
      if (Math.abs(dy) > Math.abs(dx)) { current.locked = "y"; return; }
      // Measure from here, so crossing the slop never jumps the row.
      current.locked = "x";
      current.startX = event.clientX;
      event.currentTarget.setPointerCapture(event.pointerId);
      if (rowRef.current) rowRef.current.dataset.dragging = "";
      setOpenId(id);
    }
    const value = constrain(current.origin + event.clientX - current.startX);
    x.set(value);
    current.samples.push([event.timeStamp, event.clientX]);
    if (current.samples.length > 12) current.samples.shift();
    arm(value, current.type);
  }

  function onPointerEnd(event: ReactPointerEvent<HTMLDivElement>) {
    const current = drag.current;
    if (!current || current.pointer !== event.pointerId) return;
    drag.current = null;
    if (current.locked === "x") {
      swallowClick.current = true;
      if (rowRef.current) delete rowRef.current.dataset.dragging;
      current.samples.push([event.timeStamp, event.clientX]);
      release(event.type === "pointercancel" ? 0 : velocityOf(current.samples));
      return;
    }
    // A tap on an open row closes it instead of acting on what is underneath.
    if (current.locked === null && Math.abs(x.get()) > .5) { swallowClick.current = true; settle(0); }
  }

  function onClickCapture(event: ReactMouseEvent<HTMLDivElement>) {
    if (!swallowClick.current) return;
    swallowClick.current = false;
    event.preventDefault();
    event.stopPropagation();
  }

  function moveFocusToNeighbour() {
    const row = rowRef.current;
    if (!row) return;
    const staying = (step: "nextElementSibling" | "previousElementSibling") => {
      let node = row[step];
      while (node instanceof HTMLElement && "removing" in node.dataset) node = node[step];
      return node;
    };
    const neighbour = staying("nextElementSibling") ?? staying("previousElementSibling");
    (neighbour?.querySelector<HTMLElement>("[data-swipe-more]") ?? row.parentElement)?.focus({ preventScroll: true });
  }

  useEffect(() => {
    const row = rowRef.current;
    if (!row) return;
    rows.set(id, row);
    width.current = row.offsetWidth;
    const observer = new ResizeObserver(([entry]) => { if (entry) width.current = entry.contentRect.width; });
    observer.observe(row);
    return () => { observer.disconnect(); rows.delete(id); window.clearTimeout(restoreTimer.current); setOpenId(current => current === id ? null : current); };
  }, [id, rows, setOpenId]);

  // Another row opened, or someone touched outside: put this one away.
  const closeForOthers = useEffectEvent(() => { if (openId !== id && !leaving.current && drag.current?.locked !== "x" && x.get() !== 0) settle(0); });
  useEffect(() => { closeForOthers(); }, [openId]);

  // Undo brought the item back while it was still leaving: slide it home as the height reopens.
  const returnHome = useEffectEvent(() => {
    if (!leaving.current) return;
    leaving.current = false;
    window.clearTimeout(restoreTimer.current);
    if (rowRef.current) delete rowRef.current.dataset.removing;
    settle(0);
  });
  useEffect(() => { if (present) returnHome(); }, [present]);

  const menuItems = [...leading.map((action, index) => ({ action, side: "leading" as const, index })), ...trailing.map((action, index) => ({ action, side: "trailing" as const, index }))];
  const collapse = reduced
    ? { opacity: 0, transition: { duration: motionTokens.duration.fast } }
    : { height: 0, opacity: 0, transition: { height: { ...motionTokens.spring.smooth, delay: .12 }, opacity: { duration: motionTokens.duration.instant, delay: .34 } } };

  return <SwipeActionsView {...{ ACTION, ActionLayer, Menu, MoreHorizontal, actionsOf, children, className, cn, collapse, commit, cover, covering, focusNeighbour, label, menuItems, menuOpen, motion, motionTokens, moveFocusToNeighbour, onClickCapture, onPointerDown, onPointerEnd, onPointerMove, reduced, rowRef, setMenuOpen, styles, x }} />;
}

export default SwipeActions;
