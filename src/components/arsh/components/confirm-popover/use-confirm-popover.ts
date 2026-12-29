import { animate, useAnimationControls, useMotionValue, useReducedMotion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";
import type { ConfirmPopoverPhase, ConfirmPopoverProps } from "./types";

export type ConfirmView = "idle" | "open" | "success" | "closing";

/** State machine for ConfirmPopover: geometry, phases, progress fill, focus and dismissal. */
export function useConfirmPopover(props: ConfirmPopoverProps) {
  const {
    confirmText, onConfirm, onCancel, onDone, onError,
    open: openProp, defaultOpen = false, onOpenChange, onPhaseChange,
    align = "start", side = "auto", width = 320, resultDuration = 1600, disabled,
  } = props;
  const reduced = Boolean(useReducedMotion());
  const [view, setView] = useState<ConfirmView>("idle");
  const [phase, setPhase] = useState<ConfirmPopoverPhase>("idle");
  const [typed, setTyped] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [percent, setPercent] = useState<number | null>(null);
  const [geom, setGeom] = useState({ tw: 0, th: 38, cardW: width, cardH: 160, shift: 0, up: false });
  const fill = useMotionValue(0);
  const shake = useAnimationControls();
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const confirmRef = useRef<HTMLButtonElement>(null);
  const timers = useRef<number[]>([]);
  const abortRef = useRef<AbortController | null>(null);
  const reportedRef = useRef(false);
  const closeReason = useRef<"cancel" | "done" | "controlled">("cancel");
  const phaseRef = useRef(phase);
  phaseRef.current = phase;

  const matched = !confirmText
    || typed.trim().toLowerCase() === confirmText.trim().toLowerCase();
  const setPhaseBoth = useCallback((next: ConfirmPopoverPhase) => {
    setPhase(next);
    onPhaseChange?.(next);
  }, [onPhaseChange]);
  const later = useCallback((fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  }, []);

  const matchedShare = useCallback((value: string) => {
    if (!confirmText) return 1;
    const target = confirmText.trim().toLowerCase();
    const got = value.trim().toLowerCase();
    let i = 0;
    while (i < target.length && got[i] === target[i]) i += 1;
    return target.length ? i / target.length : 1;
  }, [confirmText]);

  const openCard = useCallback(() => {
    const trigger = triggerRef.current;
    if (!trigger || disabled) return;
    const rect = trigger.getBoundingClientRect();
    const cardW = Math.min(width, window.innerWidth - 32);
    const rtl = getComputedStyle(trigger).direction === "rtl";
    let desired = align === "center"
      ? rect.left + rect.width / 2 - cardW / 2
      : (align === "end") !== rtl ? rect.right - cardW : rect.left;
    desired = Math.min(Math.max(desired, 16), window.innerWidth - 16 - cardW);
    const anchor = align === "center"
      ? rect.left + rect.width / 2 - cardW / 2
      : (align === "end") !== rtl ? rect.right - cardW : rect.left;
    setGeom((g) => ({
      ...g, tw: rect.width, th: rect.height, cardW, shift: desired - anchor,
      up: side === "top" || (side === "auto" && window.innerHeight - rect.bottom < 280 && rect.top > 280),
    }));
    setTyped("");
    setError(null);
    setPercent(null);
    fill.set(confirmText ? 0 : 1);
    setView("open");
    setPhaseBoth("confirming");
    onOpenChange?.(true);
    later(() => (confirmText ? inputRef.current : cancelRef.current)?.focus(), reduced ? 0 : 90);
  }, [align, confirmText, disabled, fill, later, onOpenChange, reduced, setPhaseBoth, side, width]);

  const finishedRef = useRef(false);
  const finishClose = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    setView("idle");
    setPhaseBoth("idle");
    triggerRef.current?.focus();
    if (closeReason.current === "cancel") onCancel?.();
    if (closeReason.current === "done") onDone?.();
  }, [onCancel, onDone, setPhaseBoth]);

  const close = useCallback((reason: "cancel" | "done" | "controlled") => {
    closeReason.current = reason;
    finishedRef.current = false;
    setView("closing");
    if (reason !== "done") setPhaseBoth("idle");
    onOpenChange?.(false);
    // Fallback: folding from the success shape may not animate size at all.
    later(finishClose, reduced ? 60 : 520);
  }, [finishClose, later, onOpenChange, reduced, setPhaseBoth]);

  const doShake = useCallback(() => {
    if (reduced) return;
    void shake.start({ x: [0, -6, 5, -3, 2, 0], transition: { duration: 0.4, ease: "easeOut" } });
  }, [reduced, shake]);

  const runConfirm = useCallback(async () => {
    setPhaseBoth("working");
    setError(null);
    setPercent(null);
    reportedRef.current = false;
    fill.set(0);
    const sweep = reduced
      ? null
      : animate(fill, 0.88, { duration: 2.6, ease: [0.22, 1, 0.36, 1] });
    if (reduced) fill.set(0.35);
    const controller = new AbortController();
    abortRef.current = controller;
    try {
      await onConfirm?.({
        signal: controller.signal,
        setProgress: (value) => {
          reportedRef.current = true;
          sweep?.stop();
          const v = Math.min(1, Math.max(0, value));
          setPercent(Math.round(v * 100));
          animate(fill, v, pickTransition(reduced, motionTokens.spring.snappy));
        },
      });
      sweep?.stop();
      await animate(fill, 1, { duration: reduced ? 0 : 0.22 }).finished;
      setPhaseBoth("success");
      setView("success");
      later(() => close("done"), resultDuration);
    } catch (err) {
      sweep?.stop();
      if (controller.signal.aborted) return;
      setError(err instanceof Error ? err.message : String(err));
      setPhaseBoth("error");
      animate(fill, 1, pickTransition(reduced, motionTokens.spring.smooth));
      doShake();
      later(() => confirmRef.current?.focus(), 60);
      onError?.(err);
    }
  }, [close, doShake, fill, later, onConfirm, onError, reduced, resultDuration, setPhaseBoth]);

  // Measure card content height so the surface can spring to it.
  useEffect(() => {
    const el = contentRef.current;
    if (!el || view !== "open") return;
    const ro = new ResizeObserver(() => {
      setGeom((g) => (Math.abs(g.cardH - el.offsetHeight) > 0.5 ? { ...g, cardH: el.offsetHeight } : g));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [view]);

  useEffect(() => {
    if (defaultOpen) openCard();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (openProp === undefined) return;
    if (openProp && view === "idle") openCard();
    if (!openProp && view === "open" && phaseRef.current !== "working") close("controlled");
  }, [openProp, view, openCard, close]);

  useEffect(() => {
    if (view !== "open") return;
    const onPointer = (e: PointerEvent) => {
      if (phaseRef.current === "working") return;
      if (!rootRef.current?.contains(e.target as Node)) close("cancel");
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && phaseRef.current !== "working") close("cancel");
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [view, close]);

  useEffect(() => () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    abortRef.current?.abort();
  }, []);

  return {
    view, phase, typed, setTyped, error, percent, geom, fill, shake, reduced, matched,
    rootRef, triggerRef, contentRef, inputRef, cancelRef, confirmRef,
    openCard, close, finishClose, doShake, runConfirm, matchedShare,
  };
}
