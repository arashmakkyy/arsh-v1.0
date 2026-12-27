import type { AgentPlanStepState } from "./types";

export interface AgentPlanLabels {
  plan: string;
  planWithCount: (count: number) => string;
  progressCount: (done: number, total: number) => string;
  progressOf: (total: number) => string;
  progressLabel: string;
  progressValue: (done: number, total: number) => string;
  state: Record<AgentPlanStepState, string>;
  planName: (model: string, goal: string) => string;
  draftHint: string;
  stepTitleLabel: (index: number, count: number) => string;
  stepPosition: (index: number, count: number) => string;
  moveStep: (title: string, index: number, count: number) => string;
  removeStep: (title: string, index: number) => string;
  untitledStep: string;
  titlePlaceholder: string;
  addStep: string;
  keepPlanning: string;
  planning: string;
  approvePlan: string;
  pause: string;
  resume: string;
  retry: string;
  skip: string;
  startOver: string;
  retryLabel: (title: string) => string;
  skipLabel: (title: string) => string;
  doneIn: (duration: string) => string;
  failedFallback: string;
  emptyDraft: string;
  addedByAgentNote: string;
  simulationIntro: (count: number) => string;
  controlledReady: string;
  stepAdded: string;
  stepRemoved: (title: string, index: number) => string;
  stepMoved: (title: string, index: number, count: number) => string;
  stepRenamed: (title: string, index: number) => string;
  stepCleared: (index: number) => string;
  approved: string;
  approvedSimulation: string;
  suggestionStreaming: string;
  suggestionAdded: (title: string) => string;
  suggestionRequested: string;
  paused: string;
  resumed: string;
  workingNote: string;
  pausedNote: string;
  retrying: (title: string) => string;
  skipping: (title: string) => string;
  stepFinished: (title: string, done: number, total: number) => string;
  stepFailed: (title: string, reason: string) => string;
  stepInserted: (title: string) => string;
  complete: (duration: string, summary: string) => string;
  reset: string;
}

export const DEFAULT_LABELS: Required<AgentPlanLabels> = {
  plan: "Plan",
  planWithCount: count => `Plan · ${count} ${count === 1 ? "step" : "steps"}`,
  progressCount: (done, total) => `${done} of ${total}`,
  progressOf: total => `of ${total}`,
  progressLabel: "Plan progress",
  progressValue: (done, total) => `${done} of ${total} steps finished`,
  state: {
    pending: "Pending",
    active: "In progress",
    done: "Done",
    failed: "Failed",
    skipped: "Skipped",
  },
  planName: (model, goal) => `${model}: ${goal}`,
  draftHint:
    "Press Alt plus Arrow Up or Arrow Down to move this step. Press Escape to undo changes since you focused this field. Press Enter to save. Press Backspace in an empty title to remove the step.",
  stepTitleLabel: (index, count) => `Step ${index + 1} of ${count} title`,
  stepPosition: (index, count) => `Position ${index + 1} of ${count}`,
  moveStep: (title, index, count) => `Move step ${index + 1}: ${title}. Position ${index + 1} of ${count}.`,
  removeStep: (title, index) => `Remove step ${index + 1}: ${title}`,
  untitledStep: "Untitled step",
  titlePlaceholder: "Describe a step",
  addStep: "Add step",
  keepPlanning: "Keep planning",
  planning: "Planning…",
  approvePlan: "Approve plan",
  pause: "Pause",
  resume: "Resume",
  retry: "Retry",
  skip: "Skip",
  startOver: "Start over",
  retryLabel: title => `Retry step: ${title}`,
  skipLabel: title => `Skip step: ${title}`,
  doneIn: duration => `Done in ${duration}.`,
  failedFallback: "The step could not be completed.",
  emptyDraft: "No steps yet. Add a step to start the plan.",
  addedByAgentNote: "Added by agent",
  simulationIntro: count => `Plan preview simulation. ${count} ${count === 1 ? "step" : "steps"} ready to edit.`,
  controlledReady: "Plan ready.",
  stepAdded: "Step added.",
  stepRemoved: (title, index) => `Removed step ${index + 1}: ${title}.`,
  stepMoved: (title, index, count) => `Moved ${title} to position ${index + 1} of ${count}.`,
  stepRenamed: (title, index) => `Renamed step ${index + 1} to ${title}.`,
  stepCleared: index => `Cleared the title of step ${index + 1}.`,
  approved: "Plan approved.",
  approvedSimulation: "Plan approved. Simulation started.",
  suggestionStreaming: "Streaming a suggested step.",
  suggestionAdded: title => `Suggested step added: ${title}.`,
  suggestionRequested: "Asked the agent for another step.",
  paused: "Plan paused.",
  resumed: "Plan resumed.",
  workingNote: "Working through the plan",
  pausedNote: "Plan is paused",
  retrying: title => `Retrying ${title}.`,
  skipping: title => `Skipped ${title}.`,
  stepFinished: (title, done, total) => `${title} finished. ${done} of ${total} steps finished.`,
  stepFailed: (title, reason) => `${title} failed. ${reason}`,
  stepInserted: title => `Agent added a step: ${title}.`,
  complete: (duration, summary) => `Plan complete. Done in ${duration}.${summary ? ` ${summary}` : ""}`,
  reset: "Plan reset to draft. Simulation ready.",
};

/** A key passed as undefined keeps its default too. */
export function withLabels(given?: Partial<AgentPlanLabels>): Required<AgentPlanLabels> {
  const clean = Object.fromEntries(
    Object.entries(given ?? {}).filter(([, value]) => value !== undefined),
  );
  return { ...DEFAULT_LABELS, ...clean };
}
