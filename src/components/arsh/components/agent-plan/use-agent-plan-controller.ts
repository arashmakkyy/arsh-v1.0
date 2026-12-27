"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { useReducedMotion } from "motion/react";
import {
  DEFAULT_GOAL,
  DEFAULT_MODEL,
  DEFAULT_STEPS,
  DEFAULT_SUMMARY,
} from "./defaults";
import {
  cleanSteps,
  cloneSteps,
  doneCount,
  publicStep,
  resetStepsForRun,
  stepState,
  totalSeconds,
} from "./helpers";
import { withLabels } from "./labels";
import { useControlledAnnouncements } from "./use-controlled-announcements";
import { usePlanDraft } from "./use-plan-draft";
import { usePlanFocus } from "./use-plan-focus";
import { usePlanSimulation } from "./use-plan-simulation";
import type {
  AgentPlanProps,
  AgentPlanStatus,
  AgentPlanStep,
  InternalAgentPlanStep,
} from "./types";

const subscribeHydration = () => () => {};
const clientSnapshot = () => true;
const serverSnapshot = () => false;

export function useAgentPlanController({
  steps: stepsProp,
  status: statusProp,
  goal: goalProp,
  model: modelProp,
  summary,
  labels: labelsProp,
  onApprove,
  onChange,
  onStepAction,
  onKeepPlanning,
  onPauseChange,
}: AgentPlanProps) {
  const controlled = statusProp !== undefined;
  const labels = useMemo(() => withLabels(labelsProp), [labelsProp]);
  const goal = goalProp ?? DEFAULT_GOAL;
  const model = modelProp ?? DEFAULT_MODEL;
  const prefersReduced = useReducedMotion() ?? false;
  const hydrated = useSyncExternalStore(subscribeHydration, clientSnapshot, serverSnapshot);
  const reduced = hydrated && prefersReduced;

  const initialRef = useRef<AgentPlanStep[]>(stepsProp ?? DEFAULT_STEPS);
  const previousStepsRef = useRef(stepsProp);
  const [localSteps, setLocalSteps] = useState<InternalAgentPlanStep[]>(() =>
    cloneSteps(stepsProp ?? DEFAULT_STEPS),
  );
  const [localStatus, setLocalStatus] = useState<AgentPlanStatus>("draft");
  const status: AgentPlanStatus = statusProp ?? localStatus;
  const baseSteps: InternalAgentPlanStep[] = controlled
    ? (stepsProp ?? DEFAULT_STEPS)
    : localSteps;

  const { rootRef, live, announce, requestFocus } = usePlanFocus();
  const {
    displaySteps,
    stepsRef,
    streamingSuggestion,
    resetDraft,
    handleRename,
    handleAdd,
    handleRemove,
    handleMove,
    handleDragStart,
    handleDragReorder,
    handleDragEnd,
    handleKeepPlanning,
    handleStreamDone,
  } = usePlanDraft({
    controlled,
    baseSteps,
    labels,
    announce,
    requestFocus,
    setSteps: setLocalSteps,
    onChange,
    onKeepPlanning,
  });

  const summaryText = summary ?? (controlled ? "" : DEFAULT_SUMMARY);
  useControlledAnnouncements({
    enabled: controlled,
    status,
    steps: displaySteps,
    summary: summaryText,
    labels,
    announce,
  });
  const { resetSimulation } = usePlanSimulation({
    enabled: !controlled,
    status,
    steps: displaySteps,
    labels,
    summary: summaryText,
    setSteps: setLocalSteps,
    setStatus: setLocalStatus,
    announce,
  });

  const introAnnounced = useRef(false);
  useEffect(() => {
    if (introAnnounced.current) return;
    introAnnounced.current = true;
    announce(controlled ? labels.controlledReady : labels.simulationIntro(displaySteps.length));
  }, [announce, controlled, displaySteps.length, labels]);

  useEffect(() => {
    if (controlled || stepsProp === previousStepsRef.current) return;
    previousStepsRef.current = stepsProp;
    initialRef.current = stepsProp ?? DEFAULT_STEPS;
    resetSimulation();
    resetDraft();
    setLocalStatus("draft");
    setLocalSteps(cloneSteps(stepsProp ?? DEFAULT_STEPS));
  }, [controlled, resetSimulation, stepsProp]);

  function handleApprove() {
    if (status !== "draft" || streamingSuggestion) return;
    const cleaned = cleanSteps(stepsRef.current);
    if (cleaned.length === 0) return;
    onApprove?.(cleaned);
    if (controlled) {
      announce(labels.approved);
    } else {
      resetSimulation();
      resetDraft();
      setLocalSteps(resetStepsForRun(cleaned));
      setLocalStatus("running");
      announce(labels.approvedSimulation);
    }
    requestFocus({ target: "pause" });
  }

  function handlePauseToggle() {
    if (status === "draft" || status === "done") return;
    const nextPaused = status !== "paused";
    onPauseChange?.(nextPaused);
    if (!controlled) setLocalStatus(nextPaused ? "paused" : "running");
    announce(nextPaused ? labels.paused : labels.resumed);
  }

  function handleStepAction(type: "retry" | "skip", step: InternalAgentPlanStep) {
    const steps = stepsRef.current;
    const current = steps.find(item => item.id === step.id);
    if (!current || stepState(current) !== "failed") return;
    const title = current.title.trim() || labels.untitledStep;
    onStepAction?.({ type, step: publicStep(current) });
    if (!controlled) {
      const next = steps.map(item => {
        if (item.id !== step.id) return item;
        if (type === "retry") {
          return {
            ...item,
            state: "active" as const,
            error: undefined,
            substeps: [...(item.substeps ?? []), "Retried after failure"],
          };
        }
        return { ...item, state: "skipped" as const, error: undefined };
      });
      setLocalSteps(next);
    }
    announce(type === "retry" ? labels.retrying(title) : labels.skipping(title));
    requestFocus({ target: "pause" });
  }

  function handleStartOver() {
    if (controlled) return;
    resetSimulation();
    resetDraft();
    const reset = resetStepsForRun(initialRef.current);
    setLocalSteps(reset);
    setLocalStatus("draft");
    announce(labels.reset);
    const first = reset[0];
    requestFocus(
      first ? { target: "title", id: first.id, selection: [0, 0] } : { target: "add" },
    );
  }

  const done = doneCount(displaySteps);
  const totalTime = totalSeconds(displaySteps);
  const canApprove = displaySteps.some(step => step.title.trim().length > 0);

  return {
    rootRef,
    live,
    labels,
    goal,
    model,
    status,
    controlled,
    reduced,
    steps: displaySteps,
    done,
    total: displaySteps.length,
    totalTime,
    summaryText,
    canApprove,
    streamingSuggestion,
    showStartOver: !controlled && status === "done",
    handleRename,
    handleAdd,
    handleRemove,
    handleMove,
    handleDragStart,
    handleDragReorder,
    handleDragEnd,
    handleKeepPlanning,
    handleStreamDone,
    handleApprove,
    handlePauseToggle,
    handleStepAction,
    handleStartOver,
  };
}
