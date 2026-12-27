"use client";

import { useEffect, useRef, useState } from "react";
import { announcementText } from "./labels";
import type { AgentActivity, AgentStatusLabels, AgentStatusState } from "./types";

export interface LiveAnnouncementInput {
  agentName: string;
  status: AgentStatusState;
  activity?: AgentActivity;
  elapsedMs?: number;
  notice?: string;
  labels: AgentStatusLabels;
}

/**
 * Announces each new activity, status change and notice once. Progress counts
 * and timer ticks never retrigger it. Clearing a notice re-announces the base
 * status once so screen readers hear that the notice has been replaced.
 */
export function useLiveAnnouncement(input: LiveAnnouncementInput) {
  const { agentName, status, activity, elapsedMs, notice, labels } = input;
  const [live, setLive] = useState(() => ({
    text: announcementText({ agentName, status, activity, elapsedMs, notice, labels }),
    seq: 0,
  }));
  const activityRef = useRef(activity);
  activityRef.current = activity;
  const elapsedRef = useRef(elapsedMs);
  elapsedRef.current = elapsedMs;
  const labelsRef = useRef(labels);
  labelsRef.current = labels;
  const previousRef = useRef<{ base: string; notice?: string; mounted: boolean }>({
    base: "",
    notice: undefined,
    mounted: false,
  });
  const activityLabel = activity?.label;

  useEffect(() => {
    const base = `${agentName}|${status}|${activityLabel ?? ""}`;
    const previous = previousRef.current;
    previousRef.current = { base, notice, mounted: true };
    if (!previous.mounted) {
      if (!notice) return;
    } else {
      const baseChanged = previous.base !== base;
      const noticeChanged = previous.notice !== notice;
      if (!baseChanged && !noticeChanged) return;
    }
    const text = announcementText({
      agentName,
      status,
      activity: activityRef.current,
      elapsedMs: elapsedRef.current,
      notice,
      labels: labelsRef.current,
    });
    setLive(current => ({ text, seq: current.seq + 1 }));
  }, [agentName, status, activityLabel, notice]);

  return live;
}
