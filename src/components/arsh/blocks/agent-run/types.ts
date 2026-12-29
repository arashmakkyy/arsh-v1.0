import type { ReactNode } from "react";

export type StepMark =
  | "think"
  | "read"
  | "search"
  | "edit"
  | "terminal"
  | "review"
  | "npm"
  | "typescript"
  | "github";

export type StepStatus = "pending" | "running" | "waiting" | "done" | "sent-back";

export interface DiffLine {
  type: "add" | "del" | "ctx";
  old?: number;
  new?: number;
  text: string;
}

export interface ChangeFile {
  path: string;
  status: "added" | "modified" | "deleted";
  lines: DiffLine[];
}

export interface ProposedChange {
  id: string;
  summary: string;
  files: ChangeFile[];
  outcome?: string;
}

export interface StepIo {
  input: string;
  output: string;
}

export interface AgentStep {
  id: string;
  mark: StepMark;
  icon?: ReactNode;
  verb: string;
  doneVerb: string;
  target?: string;
  doneTarget?: string;
  status: StepStatus;
  durationMs?: number;
  progress?: { value: number; total: number };
  io?: StepIo;
  text?: string;
  change?: ProposedChange;
  note?: string;
}

export interface ResultFile {
  path: string;
  additions: number;
  deletions: number;
}

export interface RunResult {
  summary: string;
  files: ResultFile[];
  tests?: { passed: number; total: number };
  checks?: string[];
}

export type RunStatus = "idle" | "working" | "waiting" | "done" | "stopped";

export interface AgentRunState {
  status: RunStatus;
  elapsedMs: number;
  steps: AgentStep[];
  result?: RunResult;
}

export interface ScriptStep extends Omit<AgentStep, "status"> {
  durationMs: number;
  change?: ProposedChange;
}

export interface RunScript {
  steps: ScriptStep[];
  revise?: { steps: ScriptStep[]; result: RunResult };
  result: RunResult;
}

export interface PullRequest {
  number: number;
  url?: string;
}

export interface AgentRunLabels {
  working: string;
  waiting: string;
  done: string;
  stopped: string;
  restart: string;
  start: string;
  steps: string;
  earlierSteps: (count: number) => string;
  stepsSummary: (count: number, seconds: number) => string;
  review: string;
  approved: string;
  approvedByYou: string;
  sentBack: string;
  approve: string;
  reject: string;
  cancel: string;
  sendBack: string;
  whatShouldChange: string;
  notePlaceholder: string;
  nothingWritten: string;
  added: string;
  removed: string;
  filesChanged: (count: number) => string;
  testsPassed: (passed: number, total: number) => string;
  openPullRequest: string;
  opening: string;
  pullRequestOpened: (number: number) => string;
  pullRequestFailed: string;
  simulatedPullRequest: (number: number) => string;
  waitingAnnouncement: (files: number) => string;
  doneAnnouncement: (seconds: number, passed: number, total: number) => string;
  stoppedAnnouncement: string;
}

export interface AgentRunProps {
  task?: string;
  model?: { name: string; mark?: ReactNode };
  script?: RunScript;
  run?: AgentRunState;
  autoPlay?: boolean;
  onApprove?: (change: ProposedChange) => void;
  onReject?: (change: ProposedChange, reason: string) => void;
  onOpenPullRequest?: () => Promise<PullRequest | void> | PullRequest | void;
  onRestart?: () => void;
  labels?: Partial<AgentRunLabels>;
  className?: string;
}
