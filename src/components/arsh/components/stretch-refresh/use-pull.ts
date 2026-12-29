import { useCallback, useEffect, useRef, useState } from "react";
import { animate, useMotionValue, type MotionValue } from "motion/react";
import { motionTokens } from "../../lib/motion-tokens";

export type RefreshPhase = "idle" | "pulling" | "refreshing" | "done" | "error";

/** Rubber-band resistance: raw drag distance -> sheet offset. */
export function resist(raw: number): number {
  return Math.min(112, 5.9 * Math.sqrt(Math.max(0, raw)));
}

interface Options {
  threshold: number;
  reduced: boolean;
  onRefresh: () => Promise<string | void>;
  doneLabel: string;
  errorLabel: string;
  refreshingLabel: string;
}

export interface PullState {
  pull: MotionValue<number>;
  phase: RefreshPhase;
  armed: boolean;
  result: string;
  announcement: string;
  viewportRef: React.RefObject<HTMLDivElement | null>;
  refresh: () => void;
}

/**
 * Pull gesture + refresh lifecycle. Pointer (mouse/pen), native touch, and
 * trackpad wheel all feed one raw distance; the sheet offset is the resisted
 * value. Releasing past the threshold (or pressing refresh) holds the sheet
 * open while onRefresh runs, shows the result, then settles back.
 */
export function usePull({ threshold, reduced, onRefresh, doneLabel, errorLabel, refreshingLabel }: Options): PullState {
  const pull = useMotionValue(0);
  const [phase, setPhase] = useState<RefreshPhase>("idle");
  const [armed, setArmed] = useState(false);
  const [result, setResult] = useState("");
  const [announcement, setAnnouncement] = useState("");
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const phaseRef = useRef(phase);
  phaseRef.current = phase;
  const rawRef = useRef(0);
  const timers = useRef<number[]>([]);
  const hold = Math.round(threshold * 0.89);

  const later = useCallback((fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  }, []);
  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);

  const settle = useCallback(() => {
    rawRef.current = 0;
    setArmed(false);
    if (reduced) pull.set(0);
    else animate(pull, 0, { type: "spring", stiffness: 320, damping: 30, mass: 0.9 });
  }, [pull, reduced]);

  const refresh = useCallback(() => {
    if (phaseRef.current === "refreshing") return;
    setPhase("refreshing");
    setArmed(false);
    setAnnouncement(refreshingLabel);
    if (reduced) pull.set(hold);
    else animate(pull, hold, motionTokens.spring.gentle);
    const started = Date.now();
    void (async () => {
      let ok = true;
      let label = doneLabel;
      try {
        label = (await onRefresh()) || doneLabel;
      } catch {
        ok = false;
        label = errorLabel;
      }
      const wait = Math.max(0, 650 - (Date.now() - started));
      later(() => {
        setResult(label);
        setPhase(ok ? "done" : "error");
        setAnnouncement(label);
        later(() => {
          setPhase("idle");
          settle();
        }, 1700);
      }, wait);
    })();
  }, [doneLabel, errorLabel, hold, refreshingLabel, later, onRefresh, pull, reduced, settle]);

  const setRaw = useCallback(
    (raw: number) => {
      rawRef.current = Math.max(0, raw);
      const value = resist(rawRef.current);
      pull.set(value);
      setArmed(value >= threshold);
      if (phaseRef.current === "idle" && value > 0) {
        window.getSelection()?.removeAllRanges();
        setPhase("pulling");
      }
    },
    [pull, threshold],
  );

  const release = useCallback(() => {
    if (phaseRef.current !== "pulling") return;
    if (pull.get() >= threshold) refresh();
    else {
      setPhase("idle");
      settle();
    }
  }, [pull, refresh, settle, threshold]);

  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    let drag: { id: number; startY: number; active: boolean } | null = null;
    let touch: { startY: number; active: boolean } | null = null;
    let wheelTimer = 0;

    const busy = () => phaseRef.current === "refreshing" || phaseRef.current === "done" || phaseRef.current === "error";

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType === "touch" || e.button !== 0 || busy() || el.scrollTop > 0) return;
      drag = { id: e.pointerId, startY: e.clientY, active: false };
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return;
      const dy = e.clientY - drag.startY;
      if (!drag.active && dy > 4 && el.scrollTop <= 0) {
        drag.active = true;
        el.setPointerCapture(e.pointerId);
      }
      if (drag.active) {
        e.preventDefault();
        setRaw(dy);
      }
    };
    const onPointerUp = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return;
      const wasActive = drag.active;
      drag = null;
      if (wasActive) release();
    };

    const onTouchStart = (e: TouchEvent) => {
      if (busy() || el.scrollTop > 0 || e.touches.length !== 1) return;
      touch = { startY: e.touches[0]?.clientY ?? 0, active: false };
    };
    const onTouchMove = (e: TouchEvent) => {
      if (!touch) return;
      const dy = (e.touches[0]?.clientY ?? 0) - touch.startY;
      if (!touch.active && dy > 4 && el.scrollTop <= 0) touch.active = true;
      if (touch.active) {
        e.preventDefault();
        setRaw(dy);
      }
    };
    const onTouchEnd = () => {
      const wasActive = touch?.active;
      touch = null;
      if (wasActive) release();
    };

    const onWheel = (e: WheelEvent) => {
      if (busy()) return;
      if (el.scrollTop <= 0 && e.deltaY < 0) {
        e.preventDefault();
        setRaw(rawRef.current - e.deltaY);
        window.clearTimeout(wheelTimer);
        wheelTimer = window.setTimeout(release, 150);
      } else if (phaseRef.current === "pulling" && e.deltaY > 0) {
        e.preventDefault();
        setRaw(rawRef.current - e.deltaY);
        window.clearTimeout(wheelTimer);
        wheelTimer = window.setTimeout(release, 150);
      }
    };

    el.addEventListener("pointerdown", onPointerDown);
    el.addEventListener("pointermove", onPointerMove);
    el.addEventListener("pointerup", onPointerUp);
    el.addEventListener("pointercancel", onPointerUp);
    el.addEventListener("touchstart", onTouchStart, { passive: true });
    el.addEventListener("touchmove", onTouchMove, { passive: false });
    el.addEventListener("touchend", onTouchEnd);
    el.addEventListener("touchcancel", onTouchEnd);
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      window.clearTimeout(wheelTimer);
      el.removeEventListener("pointerdown", onPointerDown);
      el.removeEventListener("pointermove", onPointerMove);
      el.removeEventListener("pointerup", onPointerUp);
      el.removeEventListener("pointercancel", onPointerUp);
      el.removeEventListener("touchstart", onTouchStart);
      el.removeEventListener("touchmove", onTouchMove);
      el.removeEventListener("touchend", onTouchEnd);
      el.removeEventListener("touchcancel", onTouchEnd);
      el.removeEventListener("wheel", onWheel);
    };
  }, [release, setRaw]);

  return { pull, phase, armed, result, announcement, viewportRef, refresh };
}
