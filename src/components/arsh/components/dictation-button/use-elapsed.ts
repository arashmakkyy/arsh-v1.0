import { useEffect, type RefObject } from "react";
import type { DictationStatus } from "./types";

/** Writes the m:ss elapsed time straight to the timer node, no re-renders. */
export function useElapsed(
  timerRef: RefObject<HTMLSpanElement | null>,
  startedAt: number | undefined,
  status: DictationStatus,
) {
  useEffect(() => {
    const el = timerRef.current;
    if (!el) return;
    if (!startedAt || (status !== "listening" && status !== "processing")) {
      if (status === "idle") el.textContent = "0:00";
      return;
    }
    const write = () => {
      const s = Math.max(0, Math.floor((Date.now() - startedAt) / 1000));
      el.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
    };
    write();
    const id = setInterval(write, 250);
    return () => clearInterval(id);
  }, [timerRef, startedAt, status]);
}
