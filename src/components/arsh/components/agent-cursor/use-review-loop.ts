"use client";

import { useEffect, useRef } from "react";
import type { AgentCursorPhase } from "./types";

export interface ReviewLoopOptions {
  enabled: boolean;
  phase: AgentCursorPhase;
  engaged: boolean;
  inView: boolean;
  speed: number;
  onAutoAccept: () => void;
  onRestart: () => void;
}

const REVIEW_HOLD_MS = 2600;
const ACCEPTED_HOLD_MS = 1900;

/** The collaborator accepts after a short pause, never while the card is hovered, focused or off screen. */
export function useReviewLoop({
  enabled,
  phase,
  engaged,
  inView,
  speed,
  onAutoAccept,
  onRestart,
}: ReviewLoopOptions): void {
  const handlers = useRef({ onAutoAccept, onRestart });
  handlers.current = { onAutoAccept, onRestart };

  useEffect(() => {
    if (!enabled || engaged || !inView) return;
    const hold = phase === "review" ? REVIEW_HOLD_MS : phase === "accepted" ? ACCEPTED_HOLD_MS : 0;
    if (hold === 0) return;
    const timer = window.setTimeout(() => {
      if (phase === "review") handlers.current.onAutoAccept();
      else handlers.current.onRestart();
    }, Math.max(200, hold / speed));
    return () => window.clearTimeout(timer);
  }, [enabled, phase, engaged, inView, speed]);
}
