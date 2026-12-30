import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import type { CheckInDraft } from "./check-in";
import { sampleGoalQuarters } from "./data";
import { keyResultProgress, objectiveProgress } from "./lib";
import type { GoalCheckIn, GoalQuarter, GoalTrackerProps } from "./types";

export interface OpenCheckIn {
  objectiveId: string;
  keyResultId: string;
  preset?: { value: number; confidence: "on-track" };
}

export function useGoalTracker({
  quarters: quartersProp,
  quarterId,
  defaultQuarterId,
  onQuarterChange,
  onCheckIn,
  autoPlay,
}: GoalTrackerProps) {
  const usingSample = quartersProp === undefined;
  const [quarters, setQuarters] = useState<GoalQuarter[]>(() => quartersProp ?? sampleGoalQuarters);
  const initialQuarter =
    quarters.find((q) => q.id === defaultQuarterId) ??
    quarters.find((q) => q.status === "active") ??
    quarters[0];
  const [internalQuarterId, setInternalQuarterId] = useState(initialQuarter?.id);
  const selectedId = quarterId ?? internalQuarterId;
  const quarterIndex = Math.max(0, quarters.findIndex((q) => q.id === selectedId));
  const quarter = quarters[quarterIndex] ?? quarters[0];
  const [direction, setDirection] = useState(1);
  const [expandedId, setExpandedId] = useState<string | null>(
    () => initialQuarter?.objectives[0]?.id ?? null,
  );
  const [open, setOpen] = useState<OpenCheckIn | null>(null);
  const [lastKr, setLastKr] = useState<Record<string, string>>({});
  const [delta, setDelta] = useState<{ keyResultId: string; points: number } | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const [panelMinHeight, setPanelMinHeight] = useState<number>();
  const panelRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const krButtons = useRef(new Map<string, HTMLButtonElement>());
  const abortRef = useRef<AbortController | null>(null);
  const reduced = useReducedMotion();
  const playEnabled = autoPlay ?? usingSample;

  const overall = useMemo(() => {
    if (!quarter || quarter.objectives.length === 0) return null;
    const mean =
      quarter.objectives.reduce((acc, o) => acc + objectiveProgress(o), 0) /
      quarter.objectives.length;
    return Math.round(mean * 100);
  }, [quarter]);

  const selectQuarter = useCallback(
    (index: number) => {
      const next = quarters[index];
      if (!next || next.id === selectedId) return;
      if (panelRef.current) setPanelMinHeight(panelRef.current.offsetHeight);
      setDirection(index > quarterIndex ? 1 : -1);
      setInternalQuarterId(next.id);
      onQuarterChange?.(next.id);
      setExpandedId(next.objectives[0]?.id ?? null);
      setOpen(null);
      setDelta(null);
    },
    [quarters, quarterIndex, selectedId, onQuarterChange],
  );

  const openCheckIn = useCallback((objectiveId: string, keyResultId: string, preset?: OpenCheckIn["preset"]) => {
    setExpandedId(objectiveId);
    setLastKr((prev) => ({ ...prev, [objectiveId]: keyResultId }));
    setOpen({ objectiveId, keyResultId, preset });
  }, []);

  const closeCheckIn = useCallback(
    (focusBack = true) => {
      abortRef.current?.abort();
      abortRef.current = null;
      const krId = open?.keyResultId;
      setOpen(null);
      if (focusBack && krId) {
        requestAnimationFrame(() => krButtons.current.get(krId)?.focus());
      }
    },
    [open],
  );

  const saveCheckIn = useCallback(
    async (objectiveId: string, keyResultId: string, draft: CheckInDraft) => {
      if (!quarter) return;
      const objective = quarter.objectives.find((o) => o.id === objectiveId);
      const kr = objective?.keyResults.find((k) => k.id === keyResultId);
      if (!objective || !kr) return;
      const checkIn: GoalCheckIn = {
        quarterId: quarter.id,
        objectiveId,
        keyResultId,
        value: draft.value,
        previousValue: kr.current,
        confidence: draft.confidence,
        note: draft.note,
      };
      const controller = new AbortController();
      abortRef.current = controller;
      if (onCheckIn) {
        await onCheckIn(checkIn, { signal: controller.signal });
      } else {
        await new Promise((resolve) => setTimeout(resolve, 450));
        if (controller.signal.aborted) throw new Error("Cancelled");
      }
      const points =
        Math.round(keyResultProgress(kr, draft.value) * 100) -
        Math.round(keyResultProgress(kr) * 100);
      setQuarters((prev) =>
        prev.map((q) =>
          q.id !== quarter.id
            ? q
            : {
                ...q,
                objectives: q.objectives.map((o) =>
                  o.id !== objectiveId
                    ? o
                    : {
                        ...o,
                        keyResults: o.keyResults.map((k) =>
                          k.id === keyResultId
                            ? { ...k, current: draft.value, confidence: draft.confidence }
                            : k,
                        ),
                      },
                ),
              },
        ),
      );
      setDelta(points !== 0 ? { keyResultId, points } : null);
      const updated = {
        ...objective,
        keyResults: objective.keyResults.map((k) =>
          k.id === keyResultId ? { ...k, current: draft.value, confidence: draft.confidence } : k,
        ),
      };
      setAnnouncement(
        `Check-in saved${onCheckIn ? "" : " (simulated)"}. ${kr.title} is now ${Math.round(keyResultProgress(kr, draft.value) * 100)}%. ${objective.title} is at ${Math.round(objectiveProgress(updated) * 100)}%.`,
      );
      setOpen(null);
      requestAnimationFrame(() => krButtons.current.get(keyResultId)?.focus());
    },
    [quarter, onCheckIn],
  );

  // Scripted demo check-in on the sample data, once, when scrolled into view.
  const playedRef = useRef(false);
  useEffect(() => {
    if (!playEnabled || reduced || playedRef.current || !quarter) return;
    const objective = quarter.objectives[0];
    const kr =
      objective?.keyResults.find((k) => k.id === "payment-success") ?? objective?.keyResults[0];
    if (!objective || !kr || quarter.status !== "active") return;
    let timers: number[] = [];
    let cancelled = false;
    const cancel = () => {
      cancelled = true;
      timers.forEach((t) => window.clearTimeout(t));
      timers = [];
    };
    const root = rootRef.current;
    root?.addEventListener("pointerdown", cancel, { once: true });
    root?.addEventListener("keydown", cancel, { once: true });
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting) || playedRef.current) return;
        playedRef.current = true;
        observer.disconnect();
        const presetValue =
          kr.id === "payment-success"
            ? 98.1
            : kr.current + (kr.target - kr.current) * 0.64;
        timers.push(
          window.setTimeout(() => {
            if (!cancelled)
              openCheckIn(objective.id, kr.id, { value: presetValue, confidence: "on-track" });
          }, 800),
        );
        timers.push(
          window.setTimeout(() => {
            if (!cancelled)
              void saveCheckIn(objective.id, kr.id, {
                value: presetValue,
                confidence: "on-track",
                note: "",
              }).catch(() => undefined);
          }, 2300),
        );
      },
      { threshold: 0.35 },
    );
    if (root) observer.observe(root);
    return () => {
      observer.disconnect();
      cancel();
      root?.removeEventListener("pointerdown", cancel);
      root?.removeEventListener("keydown", cancel);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playEnabled, reduced]);

  return {
    quarters, quarter, quarterIndex, direction, expandedId, setExpandedId,
    open, setOpen, lastKr, delta, announcement, panelMinHeight, panelRef,
    rootRef, krButtons, overall, selectQuarter, openCheckIn, closeCheckIn, saveCheckIn,
  };
}
