import type { AgentApprovalsLabels } from "./types";

export const DEFAULT_LABELS: AgentApprovalsLabels = {
  pending: "pending",
  rules: "Rules",
  alwaysAllowed: "Always allowed",
  deny: "Deny",
  approve: "Approve",
  alwaysAllow: "Always allow",
  forAgent: "For {agent}",
  forAnyAgent: "For any agent in {workspace}",
  resolved: "Resolved",
  move: "Move",
  risk: "risk",
  low: "Low",
  medium: "Medium",
  high: "High",
  approved: "Approved",
  denied: "Denied",
  allowedByRule: "Allowed by rule",
  approvedWithEdits: "Approved with edits",
  notSent: "Not sent",
  retry: "Retry",
  simulated: "Simulated, nothing ran",
  allCaughtUp: "All caught up",
  emptyBody: "Agents ask here when a tool call needs a person. Rules skip the ask.",
  restoreSample: "Restore sample requests",
  editHint: "Enter saves, Escape cancels",
  edited: "edited",
  restore: "Restore",
  by: "by",
  only: "only",
  anyAgentIn: "Any agent in {workspace}",
  removeRule: "Remove rule",
};

export function fill(template: string, values: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => values[key] ?? "");
}
