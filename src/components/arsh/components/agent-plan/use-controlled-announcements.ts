"use client";

import { useEffect, useRef } from "react";
import { doneCount, formatDuration, stepState, totalSeconds } from "./helpers";
import type { AgentPlanLabels } from "./labels";
import type { AgentPlanStatus, AgentPlanStep } from "./types";

export interface UseControlledAnnouncementsOptions {
  enabled: boolean;
  status: AgentPlanStatus;
  steps: AgentPlanStep[];
  summary: string;
  labels: Required<AgentPlanLabels>;
  announce: (message: string) => void;
}

/**
 * Announces agent-driven updates in controlled mode: a step inserted mid-run,
 * a step that failed or finished, and the final summary.
 */
export function useControlledAnnouncements({
  enabled,
  status,
  steps,
  summary,
  labels,
  announce,
}: UseControlledAnnouncementsOptions) {
  const previousSteps = useRef(steps);
  const previousStatus = useRef(status);
  const summaryRef = useRef(summary);
  summaryRef.current = summary;

  useEffect(() => {
    const previous = previousSteps.current;
    const previousStatusValue = previousStatus.current;
    previousSteps.current = steps;
    previousStatus.current = status;
    if (!enabled) return;

    const byId = new Map(previous.map(step => [step.id, step]));
    const messages: string[] = [];
    for (const step of steps) {
      const title = step.title.trim() || labels.untitledStep;
      const before = byId.get(step.id);
      if (!before) {
        if (status !== "draft") messages.push(labels.stepInserted(title));
        continue;
      }
      const nextState = stepState(step);
      if (nextState === stepState(before)) continue;
      if (nextState === "failed") {
        messages.push(labels.stepFailed(title, step.error?.trim() || labels.failedFallback));
      } else if (nextState === "done") {
        messages.push(labels.stepFinished(title, doneCount(steps), steps.length));
      }
    }
    if (status === "done" && previousStatusValue !== "done") {
      messages.push(labels.complete(formatDuration(totalSeconds(steps)), summaryRef.current));
    }
    if (messages.length > 0) announce(messages.join(" "));
  }, [announce, enabled, labels, status, steps]);
}
