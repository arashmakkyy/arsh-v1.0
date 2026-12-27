import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

export type AgentStatusState =
  | "idle"
  | "working"
  | "needs-input"
  | "paused"
  | "done"
  | "failed"
  | "stopped";

export type AgentStepStatus =
  | "pending"
  | "active"
  | "waiting"
  | "done"
  | "failed"
  | "skipped";

export type AgentIcon = LucideIcon;

export interface AgentActivity {
  label: string;
  icon?: AgentIcon;
  progress?: { value: number; total: number };
}

export interface AgentStep {
  id: string;
  label: string;
  icon?: AgentIcon;
  status: AgentStepStatus;
  startedAt?: number | Date;
  durationMs?: number;
}

export interface AgentIdentity {
  name: string;
  mark?: ReactNode;
}

export interface AgentStatusLabels {
  /** Fallback agent name when `agent.name` is not supplied. */
  defaultAgentName: string;
  ready: string;
  working: string;
  needsInput: string;
  paused: string;
  runFailed: string;
  /** Template: `{duration}`. */
  done: string;
  /** Template: `{duration}`. */
  stopped: string;
  /** Template: `{agent}`. */
  panelRegion: string;
  /** Template: `{current}`, `{total}`. */
  stepProgress: string;
  /** Template: `{finished}`, `{total}`. */
  stepsProgress: string;
  progressAriaLabel: string;
  /** Template: `{finished}`, `{total}`. */
  progressAriaValue: string;
  /** Template: `{value}`, `{total}`. */
  progressCount: string;
  /** Template: `{agent}`. */
  emptyIdle: string;
  /** Template: `{agent}`. */
  emptyLive: string;
  /** Template: `{duration}`. */
  elapsed: string;
  /** Template: `{duration}`. */
  liveDone: string;
  /** Template: `{duration}`. */
  liveStopped: string;
  pause: string;
  resume: string;
  stop: string;
  deny: string;
  approve: string;
  retry: string;
  openRun: string;
  opened: string;
  pausedNotice: string;
  resumedNotice: string;
  stoppedNotice: string;
  approvedNotice: string;
  deniedNotice: string;
  retryNotice: string;
  openRunNotice: string;
  stoppedStep: string;
  formatClock: (ms: number) => string;
  formatDuration: (ms: number) => string;
  formatSpokenDuration: (ms: number) => string;
  formatStepTime: (ms: number, live: boolean) => string;
}

export interface AgentStatusProps {
  status?: AgentStatusState;
  activity?: AgentActivity;
  steps?: AgentStep[];
  startedAt?: number | Date;
  endedAt?: number | Date;
  agent?: AgentIdentity;
  onPause?: () => void;
  onResume?: () => void;
  onStop?: () => void;
  onApprove?: () => void;
  onDeny?: () => void;
  onRetry?: () => void;
  onOpenRun?: () => void;
  settleAfter?: number | null;
  align?: "start" | "center" | "end";
  expanded?: boolean;
  defaultExpanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
  maxSteps?: number;
  notice?: string;
  labels?: Partial<AgentStatusLabels>;
  className?: string;
}

export type AgentRunScenarioId = "coding" | "research";

export interface AgentRunSimulationOptions {
  scenarioId?: AgentRunScenarioId;
  startDelay?: number;
  labels?: Partial<AgentStatusLabels>;
}

export type AgentRunSimulation = AgentStatusProps & { replay: () => void };

export interface StatusDisplay {
  key: string;
  text: string;
  tone: "plain" | "quiet" | "live";
  icon?: AgentIcon;
  progress?: { value: number; total: number };
}
