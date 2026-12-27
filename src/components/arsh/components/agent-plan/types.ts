import type { ReactNode } from "react";
import type { AgentPlanLabels } from "./labels";

export type AgentPlanStepState = "pending" | "active" | "done" | "failed" | "skipped";

export type AgentPlanStatus = "draft" | "running" | "paused" | "done";

export interface AgentPlanStep {
  id: string;
  title: string;
  /** Defaults to "pending" while running and is ignored in a draft. */
  state?: AgentPlanStepState;
  /** Short past-tense activity lines. The first word picks the icon. */
  substeps?: string[];
  /** A quiet attribution line, for example "Added by agent". */
  note?: string;
  /** Reason shown when the step is failed. */
  error?: string;
  /** Seconds a finished step took. The plan total is the sum of done steps. */
  duration?: number;
}

export interface AgentPlanModel {
  name: string;
  mark?: ReactNode;
}

export interface AgentPlanStepAction {
  type: "retry" | "skip";
  step: AgentPlanStep;
}

/** Internal-only flags keep streaming and insertion feedback out of the public data model. */
export interface InternalAgentPlanStep extends AgentPlanStep {
  streaming?: boolean;
  wash?: boolean;
}

export interface AgentPlanProps {
  steps?: AgentPlanStep[];
  status?: AgentPlanStatus;
  goal?: string;
  model?: AgentPlanModel;
  summary?: string;
  labels?: Partial<AgentPlanLabels>;
  onApprove?: (steps: AgentPlanStep[]) => void;
  onChange?: (steps: AgentPlanStep[]) => void;
  onStepAction?: (action: AgentPlanStepAction) => void;
  onKeepPlanning?: () => void;
  onPauseChange?: (paused: boolean) => void;
  className?: string;
}
