"use client";

import { useRef, useState } from "react";
import { SUGGESTED_STEPS } from "./defaults";
import {
  insertBeforeLast,
  newStepId,
  orderStepsByIds,
  publicSteps,
  reorderSteps,
} from "./helpers";
import type { AgentPlanLabels } from "./labels";
import type { PlanFocusTarget } from "./use-plan-focus";
import type {
  AgentPlanStep,
  InternalAgentPlanStep,
} from "./types";

export interface UsePlanDraftOptions {
  controlled: boolean;
  baseSteps: InternalAgentPlanStep[];
  labels: Required<AgentPlanLabels>;
  announce: (message: string) => void;
  requestFocus: (target: PlanFocusTarget) => void;
  setSteps: (steps: InternalAgentPlanStep[]) => void;
  onChange?: (steps: AgentPlanStep[]) => void;
  onKeepPlanning?: () => void;
}

/** Draft-mode state and handlers: inline rename, add, remove, reorder, drag and streaming suggestions. */
export function usePlanDraft({
  controlled,
  baseSteps,
  labels,
  announce,
  requestFocus,
  setSteps,
  onChange,
  onKeepPlanning,
}: UsePlanDraftOptions) {
  const [dragOrder, setDragOrder] = useState<string[] | null>(null);
  const dragOrderRef = useRef<string[] | null>(null);
  const dragIdRef = useRef<string | null>(null);
  const dragOriginRef = useRef<string[]>([]);
  const [streamingSuggestion, setStreamingSuggestion] = useState(false);
  const suggestionIndexRef = useRef(0);

  const displaySteps = dragOrder ? orderStepsByIds(baseSteps, dragOrder) : baseSteps;
  const stepsRef = useRef(displaySteps);
  stepsRef.current = displaySteps;

  function commitDraft(next: InternalAgentPlanStep[], message?: string) {
    if (!controlled) setSteps(next);
    onChange?.(publicSteps(next));
    if (message) announce(message);
  }

  function resetDraft() {
    dragOrderRef.current = null;
    setDragOrder(null);
    setStreamingSuggestion(false);
  }

  function handleRename(id: string, rawTitle: string) {
    const steps = stepsRef.current;
    const index = steps.findIndex(step => step.id === id);
    const step = steps[index];
    if (!step) return;
    const title = rawTitle.trim();
    if (title === step.title) return;
    const next = steps.map(item => (item.id === id ? { ...item, title } : item));
    commitDraft(next, title ? labels.stepRenamed(title, index) : labels.stepCleared(index));
  }

  function handleAdd() {
    const step: InternalAgentPlanStep = { id: newStepId(), title: "", state: "pending" };
    commitDraft([...stepsRef.current, step], labels.stepAdded);
    requestFocus({ target: "title", id: step.id, selection: [0, 0] });
  }

  function handleRemove(id: string, viaBackspace: boolean) {
    const steps = stepsRef.current;
    const index = steps.findIndex(step => step.id === id);
    const step = steps[index];
    if (!step) return;
    const next = steps.filter(item => item.id !== id);
    const title = step.title.trim() || labels.untitledStep;
    if (step.streaming) setStreamingSuggestion(false);
    commitDraft(next, labels.stepRemoved(title, index));
    if (next.length === 0) {
      requestFocus({ target: "add" });
      return;
    }
    const targetIndex = viaBackspace
      ? Math.max(0, index - 1)
      : Math.min(index, next.length - 1);
    const neighbor = next[targetIndex];
    requestFocus(neighbor ? { target: "grip", id: neighbor.id } : { target: "add" });
  }

  function handleMove(
    id: string,
    direction: -1 | 1,
    source: "grip" | "title",
    selection?: [number, number],
  ) {
    const steps = stepsRef.current;
    const index = steps.findIndex(step => step.id === id);
    const to = index + direction;
    if (index < 0 || to < 0 || to >= steps.length) return;
    const next = reorderSteps(steps, index, to);
    const moved = steps[index];
    if (!moved) return;
    const title = moved.title.trim() || labels.untitledStep;
    commitDraft(next, labels.stepMoved(title, to, next.length));
    requestFocus(
      source === "grip"
        ? { target: "grip", id }
        : { target: "title", id, selection },
    );
  }

  function handleDragStart(id: string) {
    dragIdRef.current = id;
    dragOriginRef.current = stepsRef.current.map(step => step.id);
    dragOrderRef.current = null;
    setDragOrder(null);
  }

  function handleDragReorder(ids: string[]) {
    dragOrderRef.current = ids;
    setDragOrder(ids);
  }

  function handleDragEnd() {
    const id = dragIdRef.current;
    const order = dragOrderRef.current;
    const origin = dragOriginRef.current;
    dragIdRef.current = null;
    dragOrderRef.current = null;
    setDragOrder(null);
    if (!id) return;
    const changed =
      order !== null &&
      order.length === origin.length &&
      order.some((value, index) => value !== origin[index]);
    if (changed && order) {
      const next = orderStepsByIds(stepsRef.current, order);
      const movedIndex = order.indexOf(id);
      const moved = next[movedIndex];
      if (moved) {
        const title = moved.title.trim() || labels.untitledStep;
        commitDraft(next, labels.stepMoved(title, movedIndex, next.length));
      }
    }
    requestFocus({ target: "grip", id });
  }

  function nextSuggestion(steps: InternalAgentPlanStep[]): string {
    const pool = SUGGESTED_STEPS;
    if (pool.length === 0) return "";
    for (let offset = 0; offset < pool.length; offset += 1) {
      const index = (suggestionIndexRef.current + offset) % pool.length;
      const candidate = pool[index];
      if (candidate && !steps.some(step => step.title === candidate)) {
        suggestionIndexRef.current = (index + 1) % pool.length;
        return candidate;
      }
    }
    const index = suggestionIndexRef.current % pool.length;
    suggestionIndexRef.current = (index + 1) % pool.length;
    return pool[index] ?? "";
  }

  function handleKeepPlanning() {
    if (streamingSuggestion) return;
    onKeepPlanning?.();
    if (controlled) {
      announce(labels.suggestionRequested);
      return;
    }
    const title = nextSuggestion(stepsRef.current);
    if (!title) return;
    const step: InternalAgentPlanStep = {
      id: newStepId("suggestion"),
      title,
      state: "pending",
      streaming: true,
    };
    setStreamingSuggestion(true);
    setSteps(insertBeforeLast(stepsRef.current, step));
    announce(labels.suggestionStreaming);
  }

  function handleStreamDone(id: string) {
    const steps = stepsRef.current;
    const step = steps.find(item => item.id === id);
    if (!step?.streaming) return;
    const next = steps.map(item => (item.id === id ? { ...item, streaming: false } : item));
    setStreamingSuggestion(false);
    commitDraft(next, labels.suggestionAdded(step.title));
  }

  return {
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
  };
}
