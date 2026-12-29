export type AgentTaskStatus =
  | "queued"
  | "setting-up"
  | "running"
  | "ready"
  | "failed"
  | "cancelled"
  | "merged";

export type AgentTaskFilter = "all" | "running" | "review" | "merged";

export interface TaskStep {
  text: string;
  state: "done" | "active" | "failed" | "pending";
  /** How long the step took, in seconds. Shown once the step settles. */
  seconds?: number;
  /** Extra line under a failed step, such as the failing test output. */
  detail?: string;
}

export interface TaskFile {
  path: string;
  added: number;
  removed: number;
  state: "added" | "modified" | "deleted";
}

export interface PullRequest {
  number: number;
  url?: string;
  state?: "open" | "merged" | "closed";
}

export interface AgentTask {
  id: string;
  title: string;
  repo: string;
  branch: string;
  baseBranch?: string;
  /** A model id from `models`. */
  model: string;
  status: AgentTaskStatus;
  /** Epoch milliseconds. */
  startedAt: number;
  /** Epoch milliseconds; the elapsed readout freezes here. */
  finishedAt?: number;
  /** The live line shown while the task runs, such as "Running tests". */
  step?: string;
  steps?: TaskStep[];
  files?: TaskFile[];
  checks?: "passed" | "failed" | "pending";
  pullRequest?: PullRequest;
  /** Why a failed task failed, shown on its state line. */
  error?: string;
}

export interface Repository {
  name: string;
  branches: string[];
  defaultBranch: string;
}

export interface AgentModel {
  id: string;
  name: string;
  short: string;
  provider: "anthropic" | "openai" | "google";
}

export interface StartRequest {
  prompt: string;
  repo: string;
  branch: string;
  model: string;
}

export interface AgentTasksLabels {
  placeholder: string;
  repository: string;
  branch: string;
  model: string;
  start: string;
  filters: Record<AgentTaskFilter, string>;
  queued: string;
  waitingForRunner: string;
  settingUp: string;
  running: string;
  ready: string;
  failed: string;
  cancelled: string;
  merged: string;
  checksPassed: string;
  checksFailed: string;
  checksPending: string;
  files: (count: number) => string;
  linesAdded: (count: number) => string;
  linesRemoved: (count: number) => string;
  filesChanged: (count: number) => string;
  createPullRequest: string;
  creatingPullRequest: string;
  pullRequestOpen: (number: number) => string;
  pullRequestMerged: (number: number) => string;
  tryAgain: string;
  cancel: string;
  retry: string;
  archive: string;
  archived: (title: string) => string;
  undo: string;
  steps: string;
  changedFiles: string;
  stepDone: string;
  stepActive: string;
  stepFailed: string;
  stepPending: string;
  fileAdded: string;
  fileModified: string;
  fileDeleted: string;
  empty: string;
  startError: string;
  simulatedNote: string;
  startedAnnouncement: (title: string) => string;
  finishedAnnouncement: (title: string) => string;
  cancelledAnnouncement: (title: string) => string;
  retriedAnnouncement: (title: string) => string;
  archivedAnnouncement: (title: string) => string;
  pullRequestAnnouncement: (number: number) => string;
}

export interface AgentTasksProps {
  /**
   * The tasks to show, newest first. Passing it makes the list controlled:
   * nothing is simulated, every action calls back and you update the tasks.
   * Leave it out for the simulated demo.
   */
  tasks?: AgentTask[];
  repositories?: Repository[];
  models?: AgentModel[];
  onStart?: (request: StartRequest) => void | Promise<void>;
  onCreatePullRequest?: (task: AgentTask) => PullRequest | Promise<PullRequest>;
  onCancel?: (task: AgentTask) => void;
  onRetry?: (task: AgentTask) => void;
  onArchive?: (task: AgentTask) => void;
  defaultFilter?: AgentTaskFilter;
  labels?: Partial<AgentTasksLabels>;
  className?: string;
}
