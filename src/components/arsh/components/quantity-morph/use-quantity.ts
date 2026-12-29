"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  animate,
  useAnimationControls,
  useMotionValue,
  useReducedMotion,
} from "motion/react";
import { DEFAULT_LABELS, type QuantityMorphProps } from "./types";

export const MORPH = {
  type: "spring",
  stiffness: 480,
  damping: 34,
  mass: 0.9,
} as const;
const CLOSE = { type: "spring", stiffness: 420, damping: 42, mass: 0.9 } as const;

export function fill(
  template: string,
  vars: Record<string, string | number>,
) {
  return template.replace(/\{(\w+)\}/g, (_, key: string) =>
    String(vars[key] ?? ""),
  );
}

/**
 * Quantity state, pill-width spring, refusal note/lean, focus hand-off
 * between the Add face and the spinbutton, and live announcements.
 */
export function useQuantity(props: QuantityMorphProps) {
  const {
    value: controlled,
    defaultValue = 0,
    onValueChange,
    min = 1,
    max = 10,
    removable = true,
    name = "",
    limitMessage,
    onRefuse,
    disabled = false,
    labels: labelOverrides,
  } = props;
  const labels = { ...DEFAULT_LABELS, ...labelOverrides };
  const reduced = useReducedMotion();
  const [inner, setInner] = useState(defaultValue);
  const value = controlled ?? inner;
  const open = value > 0;

  const rootRef = useRef<HTMLDivElement>(null);
  const faceRef = useRef<HTMLDivElement>(null);
  const addRef = useRef<HTMLButtonElement>(null);
  const valueRef = useRef<HTMLSpanElement>(null);
  const pendingFocus = useRef<"add" | "value" | null>(null);
  const prevOpen = useRef(open);
  const prevWidth = useRef<number | null>(null);
  const width = useMotionValue<number | "auto">("auto");
  const lean = useAnimationControls();
  const [note, setNote] = useState<{ text: string; key: number } | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const [rtl, setRtl] = useState(false);
  const noteTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (rootRef.current) {
      setRtl(getComputedStyle(rootRef.current).direction === "rtl");
    }
  }, []);

  // Spring the pill width between faces, then hand it back to auto.
  useEffect(() => {
    if (prevOpen.current === open) return;
    prevOpen.current = open;
    const face = faceRef.current;
    if (!face || prevWidth.current == null) return;
    if (reduced) {
      width.set("auto");
      return;
    }
    width.set(prevWidth.current);
    const controls = animate(width, face.offsetWidth, {
      ...(open ? MORPH : CLOSE),
      onComplete: () => width.set("auto"),
    });
    return () => controls.stop();
  }, [open, reduced, width]);

  useEffect(() => {
    if (!pendingFocus.current) return;
    const target =
      pendingFocus.current === "add" ? addRef.current : valueRef.current;
    pendingFocus.current = null;
    target?.focus({ preventScroll: true });
  }, [open]);

  useEffect(
    () => () => {
      if (noteTimer.current) clearTimeout(noteTimer.current);
    },
    [],
  );

  const commit = useCallback(
    (next: number, announce: string) => {
      prevWidth.current = faceRef.current?.offsetWidth ?? null;
      if (controlled === undefined) setInner(next);
      onValueChange?.(next);
      setAnnouncement(announce);
    },
    [controlled, onValueChange],
  );

  const refuse = useCallback(
    (reason: "min" | "max") => {
      const limit = reason === "max" ? max : min;
      const text =
        limitMessage?.(reason, limit) ??
        (reason === "max" ? `Limit ${limit} per order` : `Minimum ${limit}`);
      setNote((n) => ({ text, key: (n?.key ?? 0) + 1 }));
      setAnnouncement(text);
      onRefuse?.(reason);
      if (noteTimer.current) clearTimeout(noteTimer.current);
      noteTimer.current = setTimeout(() => setNote(null), 2400);
      if (!reduced) {
        const toward = (reason === "max" ? 1 : -1) * (rtl ? -1 : 1);
        void lean.start({
          x: [0, toward * 4, toward * -2, 0],
          transition: { duration: 0.28, ease: "easeOut" },
        });
      }
    },
    [limitMessage, max, min, onRefuse, reduced, rtl, lean],
  );

  const add = useCallback(() => {
    if (disabled) return;
    pendingFocus.current = "value";
    commit(min, fill(labels.added, { name, value: min }));
  }, [commit, disabled, labels.added, min, name]);

  const remove = useCallback(() => {
    if (disabled) return;
    pendingFocus.current = "add";
    commit(0, fill(labels.removed, { name }));
  }, [commit, disabled, labels.removed, name]);

  const change = useCallback(
    (delta: number) => {
      if (disabled) return;
      const next = value + delta;
      if (next > max) return refuse("max");
      if (next < min) {
        if (removable && delta < 0) return remove();
        return refuse("min");
      }
      commit(next, fill(labels.quantityNow, { value: next }));
    },
    [
      commit,
      disabled,
      labels.quantityNow,
      max,
      min,
      refuse,
      removable,
      remove,
      value,
    ],
  );

  const jump = useCallback(
    (next: number) => {
      if (disabled || next === value) return;
      commit(next, fill(labels.quantityNow, { value: next }));
    },
    [commit, disabled, labels.quantityNow, value],
  );

  return {
    labels,
    reduced,
    value,
    open,
    atMin: value <= min,
    atMax: value >= max,
    rootRef,
    faceRef,
    addRef,
    valueRef,
    width,
    lean,
    note,
    announcement,
    rtl,
    add,
    remove,
    change,
    jump,
  };
}
