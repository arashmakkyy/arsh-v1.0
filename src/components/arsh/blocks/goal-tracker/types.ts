import type { ReactNode } from "react";

export type GoalConfidence = "on-track" | "at-risk" | "off-track";
export type GoalQuarterStatus = "active" | "closed" | "planning";

export interface GoalKeyResult {
  id: string;
  title: string;
  /** Value when the quarter began, in the metric's own units. */
  start: number;
  /** Value that counts as 100%. May be below `start` (latency, cost). */
  target: number;
  /** Latest checked-in value. */
  current: number;
  prefix?: string;
  unit?: string;
  decimals?: number;
  confidence: GoalConfidence;
  source?: { name: string; icon?: ReactNode };
}

export interface GoalObjective {
  id: string;
  title: string;
  owner: { name: string; avatar?: string };
  keyResults: GoalKeyResult[];
}

export interface GoalQuarter {
  id: string;
  label: string;
  status: GoalQuarterStatus;
  meta?: string;
  footnote?: string;
  objectives: GoalObjective[];
}

export interface GoalCheckIn {
  quarterId: string;
  objectiveId: string;
  keyResultId: string;
  value: number;
  previousValue: number;
  confidence: GoalConfidence;
  note: string;
}

export interface GoalTrackerProps {
  quarters?: GoalQuarter[];
  title?: string;
  quarterId?: string;
  defaultQuarterId?: string;
  onQuarterChange?: (quarterId: string) => void;
  onCheckIn?: (
    checkIn: GoalCheckIn,
    context: { signal: AbortSignal },
  ) => Promise<void> | void;
  autoPlay?: boolean;
  className?: string;
}
