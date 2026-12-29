import type { ReactNode } from "react";

export interface OrchestratorSubtask {
  id: string;
  title: string;
  instruction?: string;
  workerId?: string;
}

export interface OrchestratorWorker {
  id: string;
  name: string;
  mark?: ReactNode;
}

export type OrchestratorEvent =
  | { type: "plan"; subtask: OrchestratorSubtask }
  | { type: "dispatch"; subtaskId: string }
  | { type: "tool"; subtaskId: string; tool: string; target?: string }
  | { type: "toolResult"; subtaskId: string; detail: string }
  | { type: "output"; subtaskId: string; delta: string; newLine?: boolean }
  | { type: "usage"; subtaskId?: string; tokens: number; cost: number }
  | { type: "error"; subtaskId: string; message: string; retryInMs?: number }
  | { type: "retry"; subtaskId: string }
  | { type: "result"; subtaskId: string; text: string }
  | { type: "fail"; subtaskId: string; message: string }
  | { type: "summary"; delta: string }
  | { type: "done" };

export interface OrchestratorRunContext {
  goal: string;
  plan: OrchestratorSubtask[];
  workers: OrchestratorWorker[];
  concurrency: () => number;
  signal: AbortSignal;
}

export type OrchestratorRun = (
  context: OrchestratorRunContext,
) => AsyncIterable<OrchestratorEvent>;

export interface OrchestratorLaneResult {
  subtask: OrchestratorSubtask;
  worker: OrchestratorWorker;
  status: string;
  text: string;
  tokens: number;
  cost: number;
  timeMs: number;
}

export interface OrchestratorResult {
  summary: string;
  tokens: number;
  cost: number;
  wallMs: number;
  sequentialMs: number;
  speedup: number;
  lanes: OrchestratorLaneResult[];
}

export interface AgentOrchestratorLabels {
  concurrency?: string;
  run?: string;
  stop?: string;
  runAgain?: string;
  lead?: string;
  summary?: string;
  copySummary?: string;
  copied?: string;
  tokens?: string;
  cost?: string;
  wallTime?: string;
  inSequence?: string;
  faster?: (speedup: string) => string;
  returned?: (count: number, total: number) => string;
  merged?: (count: number) => string;
  working?: (count: number) => string;
  workingQueued?: (working: number, queued: number) => string;
  merging?: string;
  writingSummary?: string;
  done?: string;
  stopped?: string;
  planning?: string;
}

export interface AgentOrchestratorProps {
  goal?: string;
  plan?: OrchestratorSubtask[];
  workers?: OrchestratorWorker[];
  lead?: { name: string; mark?: ReactNode };
  run?: OrchestratorRun;
  concurrency?: number;
  defaultConcurrency?: number;
  onConcurrencyChange?: (value: number) => void;
  autoStart?: boolean;
  onComplete?: (result: OrchestratorResult) => void;
  labels?: AgentOrchestratorLabels;
  className?: string;
}
