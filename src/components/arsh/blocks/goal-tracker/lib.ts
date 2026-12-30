import type { GoalConfidence, GoalKeyResult, GoalObjective } from "./types";

export function keyResultProgress(kr: GoalKeyResult, value = kr.current): number {
  if (kr.target === kr.start) return value >= kr.target ? 1 : 0;
  const raw = (value - kr.start) / (kr.target - kr.start);
  return Math.min(1, Math.max(0, raw));
}

export function objectiveProgress(objective: GoalObjective): number {
  if (objective.keyResults.length === 0) return 0;
  const sum = objective.keyResults.reduce((acc, kr) => acc + keyResultProgress(kr), 0);
  return sum / objective.keyResults.length;
}

const CONFIDENCE_SCORE: Record<GoalConfidence, number> = {
  "on-track": 0,
  "at-risk": 1,
  "off-track": 2,
};
const SCORE_CONFIDENCE: GoalConfidence[] = ["on-track", "at-risk", "off-track"];

export function objectiveConfidence(objective: GoalObjective): GoalConfidence {
  if (objective.keyResults.length === 0) return "on-track";
  const mean =
    objective.keyResults.reduce((acc, kr) => acc + CONFIDENCE_SCORE[kr.confidence], 0) /
    objective.keyResults.length;
  return SCORE_CONFIDENCE[Math.round(mean)] ?? "on-track";
}

export function formatGoalValue(kr: GoalKeyResult, value = kr.current): string {
  const decimals = kr.decimals ?? 0;
  const formatted = value.toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  return `${kr.prefix ?? ""}${formatted}${kr.unit ?? ""}`;
}

export const CONFIDENCE_LABEL: Record<GoalConfidence, string> = {
  "on-track": "On track",
  "at-risk": "At risk",
  "off-track": "Off track",
};
