import type { ReactNode } from "react";

export type WorkflowAppId =
  | "gmail" | "slack" | "linear" | "claude" | "notion"
  | "sheets" | "hubspot" | "zendesk" | "github" | "stripe" | "branch";

export type WorkflowApp = WorkflowAppId | { name: string; mark?: ReactNode };

export type WorkflowOutput =
  | { type: "email"; from: string; address?: string; subject: string; preview: string }
  | { type: "label"; label: string; confidence?: number; reason?: string }
  | { type: "route"; pathId: string; note?: string }
  | { type: "message"; channel: string; author: string; text: string }
  | { type: "record"; id: string; title: string; meta?: string }
  | { type: "text"; text: string };

export interface WorkflowPath {
  id: string;
  label: string;
  steps: WorkflowStep[];
}

export interface WorkflowStep {
  id: string;
  kind: "trigger" | "ai" | "action" | "branch";
  app: WorkflowApp;
  title: string;
  detail?: string;
  activity?: string;
  output?: WorkflowOutput;
  durationMs?: number;
  error?: string;
  paths?: WorkflowPath[];
}

export type WorkflowCatalogItem = Omit<WorkflowStep, "id" | "paths">;

export interface WorkflowRunResult {
  status: "passed" | "failed";
  durationMs: number;
  outputs: Record<string, WorkflowOutput>;
  failedStepId?: string;
}

export interface AiWorkflowLabels {
  testRun: string;
  runAgain: string;
  stop: string;
  running: string;
  runningTest: string;
  addStep: string;
  addTo: (path: string) => string;
  searchApps: string;
  removeStep: (title: string) => string;
  retry: string;
  failed: string;
  skipped: string;
  branch: string;
  action: string;
  aiStep: string;
  trigger: string;
  doneIn: (duration: string) => string;
  passedIn: (duration: string) => string;
  simulatedNote: string;
  stoppedNote: string;
  failedAt: (title: string) => string;
  noSteps: string;
  startWithTrigger: string;
  startWithTriggerHint: string;
  loadingSteps: string;
  confidence: string;
  now: string;
  noResults: string;
}

export interface AiWorkflowProps {
  title?: string;
  description?: string;
  steps?: WorkflowStep[];
  defaultSteps?: WorkflowStep[];
  onStepsChange?: (steps: WorkflowStep[]) => void;
  catalog?: WorkflowCatalogItem[];
  onRunStep?: (
    step: WorkflowStep,
    context: { signal: AbortSignal; previous: Record<string, WorkflowOutput>; attempt: number },
  ) => Promise<WorkflowOutput | void>;
  onRunComplete?: (result: WorkflowRunResult) => void;
  loading?: boolean;
  autoPlay?: boolean;
  editable?: boolean;
  labels?: Partial<AiWorkflowLabels>;
  className?: string;
}

export type StepState = "idle" | "running" | "done" | "failed" | "skipped";

export interface StepStatus {
  state: StepState;
  durationMs?: number;
  output?: WorkflowOutput;
  error?: string;
}

export function appName(app: WorkflowApp): string {
  if (typeof app !== "string") return app.name;
  return app.charAt(0).toUpperCase() + app.slice(1);
}

export function formatDuration(ms: number): string {
  return ms >= 1000 ? `${(Math.floor(ms / 100) / 10).toFixed(1)}s` : `${Math.round(ms)}ms`;
}
