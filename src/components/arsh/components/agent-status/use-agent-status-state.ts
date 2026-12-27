"use client";

import { useCallback, useEffect, useState } from "react";
import { toMs } from "./labels";
import type { AgentStatusState } from "./types";

export function useExpandedState(input: {
  expanded?: boolean;
  defaultExpanded: boolean;
  onExpandedChange?: (expanded: boolean) => void;
}) {
  const { expanded: expandedProp, defaultExpanded, onExpandedChange } = input;
  const [uncontrolled, setUncontrolled] = useState(defaultExpanded);
  const expanded = expandedProp ?? uncontrolled;
  const setExpanded = useCallback(
    (next: boolean) => {
      if (expandedProp === undefined) setUncontrolled(next);
      onExpandedChange?.(next);
    },
    [expandedProp, onExpandedChange],
  );
  return { expanded, setExpanded };
}

export function useSettledStatus(
  status: AgentStatusState,
  startedAt: number | Date | undefined,
  endedAt: number | Date | undefined,
  settleAfter: number | null,
): AgentStatusState {
  const startedMs = toMs(startedAt);
  const endedMs = toMs(endedAt);
  const key =
    status === "done" || status === "stopped"
      ? `${status}:${endedMs ?? startedMs ?? 0}`
      : null;
  const [settledKey, setSettledKey] = useState<string | null>(null);
  useEffect(() => {
    if (!key || settleAfter === null) return;
    const id = window.setTimeout(() => setSettledKey(key), settleAfter);
    return () => window.clearTimeout(id);
  }, [key, settleAfter]);
  return key && settledKey === key ? "idle" : status;
}

export function useOpenConfirm(onOpenRun?: () => void) {
  const [confirmed, setConfirmed] = useState(false);
  useEffect(() => {
    if (!confirmed) return;
    const id = window.setTimeout(() => setConfirmed(false), 1600);
    return () => window.clearTimeout(id);
  }, [confirmed]);
  const trigger = useCallback(() => {
    onOpenRun?.();
    setConfirmed(true);
  }, [onOpenRun]);
  return { confirmed, trigger };
}
