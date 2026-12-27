import { SIM_SCRIPTS } from "./defaults";
import type {
  AgentPlanStep,
  AgentPlanStepState,
  InternalAgentPlanStep,
} from "./types";

export type SubstepKind =
  | "read"
  | "edited"
  | "created"
  | "searched"
  | "found"
  | "ran"
  | "measured"
  | "note";

const VERBS: Record<string, SubstepKind> = {
  read: "read",
  edited: "edited",
  created: "created",
  searched: "searched",
  found: "found",
  ran: "ran",
  measured: "measured",
};

export function substepKind(line: string): SubstepKind {
  const first = line.trim().split(/\s+/)[0]?.toLowerCase() ?? "";
  return VERBS[first] ?? "note";
}

export function stepState(step: AgentPlanStep): AgentPlanStepState {
  return step.state ?? "pending";
}

export function doneCount(steps: AgentPlanStep[]): number {
  return steps.filter(step => stepState(step) === "done").length;
}

export function totalSeconds(steps: AgentPlanStep[]): number {
  return steps.reduce(
    (sum, step) => sum + (stepState(step) === "done" ? Math.max(0, step.duration ?? 0) : 0),
    0,
  );
}

export function formatDuration(seconds: number): string {
  const rounded = Math.max(0, Math.round(seconds));
  const minutes = Math.floor(rounded / 60);
  const rest = rounded % 60;
  if (minutes === 0) return `${rest}s`;
  if (rest === 0) return `${minutes}m`;
  return `${minutes}m ${rest}s`;
}

export function publicStep(step: InternalAgentPlanStep): AgentPlanStep {
  const { streaming: _streaming, wash: _wash, ...rest } = step;
  return rest;
}

export function publicSteps(steps: InternalAgentPlanStep[]): AgentPlanStep[] {
  return steps.map(publicStep);
}

/** Titles are trimmed and empty rows are dropped when a plan is approved. */
export function cleanSteps(steps: InternalAgentPlanStep[]): AgentPlanStep[] {
  return publicSteps(steps)
    .map(step => ({ ...step, title: step.title.trim() }))
    .filter(step => step.title.length > 0);
}

export function resetStepsForRun(steps: AgentPlanStep[]): InternalAgentPlanStep[] {
  return steps.map(step => ({
    id: step.id,
    title: step.title.trim(),
    state: "pending",
    ...(step.note ? { note: step.note } : {}),
  }));
}

export function cloneSteps(steps: AgentPlanStep[]): InternalAgentPlanStep[] {
  return steps.map(step => ({
    ...step,
    substeps: step.substeps ? [...step.substeps] : undefined,
  }));
}

export function reorderSteps<T>(steps: T[], from: number, to: number): T[] {
  if (from === to || from < 0 || to < 0 || from >= steps.length || to >= steps.length) {
    return steps;
  }
  const next = [...steps];
  const [moved] = next.splice(from, 1);
  if (moved === undefined) return steps;
  next.splice(to, 0, moved);
  return next;
}

export function orderStepsByIds<T extends { id: string }>(steps: T[], ids: string[]): T[] {
  const byId = new Map(steps.map(step => [step.id, step]));
  const ordered: T[] = [];
  const seen = new Set<string>();
  for (const id of ids) {
    const step = byId.get(id);
    if (step && !seen.has(id)) {
      ordered.push(step);
      seen.add(id);
    }
  }
  for (const step of steps) {
    if (!seen.has(step.id)) ordered.push(step);
  }
  return ordered;
}

export function scriptFor(step: AgentPlanStep) {
  return (
    SIM_SCRIPTS[step.id] ?? {
      substeps: ["Read the relevant files", "Ran checks"],
      duration: 30,
    }
  );
}

export function insertBeforeLast<T>(steps: T[], item: T): T[] {
  const at = Math.max(0, steps.length - 1);
  return [...steps.slice(0, at), item, ...steps.slice(at)];
}

let serial = 0;

export function newStepId(prefix = "step"): string {
  serial += 1;
  return `${prefix}-${Date.now().toString(36)}-${serial.toString(36)}`;
}

export function splitChunks(text: string, size = 2): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  const chunks: string[] = [];
  for (let i = 0; i < words.length; i += size) {
    const chunk = words.slice(i, i + size).join(" ");
    chunks.push(i + size < words.length ? `${chunk} ` : chunk);
  }
  return chunks;
}
