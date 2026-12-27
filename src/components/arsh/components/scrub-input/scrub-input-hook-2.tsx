"use client";

import { useCallback, useEffect } from "react";
import { animate } from "motion/react";
import { settle } from "./scrub-input-helpers";

export function useScrubInput2(params: Record<string, any>) {
  const { drag, emit, handleRef, latest, onValueCommit, reduced, scrubbing, setModifier, setScrubbing, strain, suppressClick } = params;
const endScrub = useCallback((cancel: boolean) => {
    const state = drag.current;
    drag.current = null;
    if (!state) return;
    document.documentElement.style.removeProperty("cursor");
    if (document.pointerLockElement === handleRef.current) document.exitPointerLock?.();
    setScrubbing(null);
    setModifier(null);
    if (!state.moved) return;
    suppressClick.current = true;
    if (cancel) emit(state.start, "scrub", true);
    else onValueCommit?.(latest.current.current, { source: "scrub", unit: latest.current.unit });
    if (reduced) strain.jump(0); else animate(strain, 0, settle);
  }, [emit, onValueCommit, reduced, strain]);

  useEffect(() => {
    if (!scrubbing) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") { event.preventDefault(); endScrub(true); return; }
      if (event.key === "Shift" || event.key === "Alt") setModifier(event.shiftKey ? "coarse" : event.altKey ? "fine" : null);
    };
    const onLock = () => { if (drag.current?.locked && document.pointerLockElement !== handleRef.current) endScrub(false); };
    window.addEventListener("keydown", onKey);
    window.addEventListener("keyup", onKey);
    document.addEventListener("pointerlockchange", onLock);
    return () => { window.removeEventListener("keydown", onKey); window.removeEventListener("keyup", onKey); document.removeEventListener("pointerlockchange", onLock); };
  }, [endScrub, scrubbing]);

  useEffect(() => () => { document.documentElement.style.removeProperty("cursor"); }, []);
  return { endScrub };
}

