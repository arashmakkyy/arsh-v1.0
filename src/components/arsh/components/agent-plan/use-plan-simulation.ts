"use client";

import { useCallback, useEffect, useRef } from "react";
import type { Dispatch, SetStateAction } from "react";
import { SIM_INSERTED_STEP } from "./defaults";
import {
  doneCount,
  formatDuration,
  scriptFor,
  stepState,
  totalSeconds,
} from "./helpers";
import type { AgentPlanLabels } from "./labels";
import type {
  AgentPlanStatus,
  InternalAgentPlanStep,
} from "./types";

export interface UsePlanSimulationOptions {
  enabled: boolean;
  status: AgentPlanStatus;
  steps: InternalAgentPlanStep[];
  labels: Required<AgentPlanLabels>;
  summary: string;
  setSteps: Dispatch<SetStateAction<InternalAgentPlanStep[]>>;
  setStatus: (status: AgentPlanStatus) => void;
  announce: (message: string) => void;
}

/**
 * Drives the built-in preview. Each state change schedules at most one timer; pausing clears it,
 * and a failed step waits for Retry or Skip instead of scheduling anything.
 */
export function usePlanSimulation({
  enabled,
  status,
  steps,
  labels,
  summary,
  setSteps,
  setStatus,
  announce,
}: UsePlanSimulationOptions) {
  const failedOnce = useRef(new Set<string>());
  const inserted = useRef(false);
  const summaryRef = useRef(summary);
  summaryRef.current = summary;

  const resetSimulation = useCallback(() => {
    failedOnce.current = new Set<string>();
    inserted.current = false;
  }, []);

  useEffect(() => {
    if (!enabled || status !== "running") return;

    const active = steps.find(step => stepState(step) === "active");
    const hasFailed = steps.some(step => stepState(step) === "failed");

    if (!active) {
      if (hasFailed) return;
      const next = steps.find(step => stepState(step) === "pending");
      if (!next) {
        const timer = window.setTimeout(() => {
          setStatus("done");
          const seconds = totalSeconds(steps);
          announce(labels.complete(formatDuration(seconds), summaryRef.current));
        }, 320);
        return () => window.clearTimeout(timer);
      }
      const timer = window.setTimeout(() => {
        setSteps(
          steps.map(step =>
            step.id === next.id
              ? { ...step, state: "active", error: undefined }
              : step,
          ),
        );
      }, 360);
      return () => window.clearTimeout(timer);
    }

    const script = scriptFor(active);
    const substeps = active.substeps ?? [];
    if (substeps.length < script.substeps.length) {
      const nextLine = script.substeps[substeps.length]!;
      const timer = window.setTimeout(() => {
        setSteps(
          steps.map(step =>
            step.id === active.id
              ? { ...step, substeps: [...(step.substeps ?? []), nextLine] }
              : step,
          ),
        );
      }, 560);
      return () => window.clearTimeout(timer);
    }

    const shouldFail = Boolean(script.failError) && !failedOnce.current.has(active.id);
    const timer = window.setTimeout(() => {
      if (shouldFail) {
        failedOnce.current.add(active.id);
        const reason = script.failError ?? labels.failedFallback;
        setSteps(
          steps.map(step =>
            step.id === active.id
              ? { ...step, state: "failed", error: reason }
              : step,
          ),
        );
        announce(labels.stepFailed(active.title, reason));
        return;
      }

      let next = steps.map(step =>
        step.id === active.id
          ? { ...step, state: "done" as const, duration: script.duration, error: undefined }
          : step,
      );
      let insertedTitle: string | null = null;
      if (!inserted.current && doneCount(next) >= 2) {
        inserted.current = true;
        if (!next.some(step => step.id === SIM_INSERTED_STEP.id)) {
          const at = Math.min(2, Math.max(0, next.length - 1));
          const insertedStep: InternalAgentPlanStep = {
            ...SIM_INSERTED_STEP,
            state: "pending",
            wash: true,
          };
          next = [...next.slice(0, at), insertedStep, ...next.slice(at)];
          insertedTitle = insertedStep.title;
        }
      }
      setSteps(next);
      const finished = labels.stepFinished(active.title, doneCount(next), next.length);
      announce(
        insertedTitle
          ? `${labels.stepInserted(insertedTitle)} ${finished}`
          : finished,
      );
    }, 720);
    return () => window.clearTimeout(timer);
  }, [enabled, status, steps, labels, setSteps, setStatus, announce]);

  return { resetSimulation };
}
