export type ApprovalRisk = "low" | "medium" | "high";
export type ApprovalOutcome = "approved" | "denied" | "allowed";
export type ApprovalProvider = "anthropic" | "openai" | "google";
export type ApprovalBrand =
  | "vercel"
  | "gmail"
  | "postgresql"
  | "linear"
  | "github"
  | "sentry"
  | "stripe";

export interface ApprovalAgent {
  id: string;
  name: string;
  model: string;
  provider?: ApprovalProvider;
}

export interface ApprovalTool {
  id: string;
  name: string;
  action: string;
  brand?: ApprovalBrand;
}

export interface ApprovalArgument {
  key: string;
  label: string;
  value: string;
  editable?: boolean;
  mono?: boolean;
  multiline?: boolean;
}

export interface ApprovalRequest {
  id: string;
  agent: ApprovalAgent;
  tool: ApprovalTool;
  title: string;
  summary: string;
  reason: string;
  args: ApprovalArgument[];
  risk: ApprovalRisk;
  requestedAt: string;
}

export interface ApprovalRule {
  id: string;
  tool: ApprovalTool;
  scope: "agent" | "workspace";
  agent?: { id: string; name: string };
  createdBy?: string;
  createdAt?: string;
}

export interface ResolvedEntry {
  id: string;
  agentName: string;
  tool: ApprovalTool;
  summary: string;
  outcome: ApprovalOutcome;
  edited?: boolean;
  decidedBy: string;
  decidedAt: string;
}

export interface ApprovalDecision {
  requestId: string;
  outcome: ApprovalOutcome;
  args: Record<string, string>;
  edited: boolean;
  ruleId?: string;
  decidedBy: string;
  decidedAt: string;
}

export interface AgentApprovalsLabels {
  pending: string;
  rules: string;
  alwaysAllowed: string;
  deny: string;
  approve: string;
  alwaysAllow: string;
  forAgent: string;
  forAnyAgent: string;
  resolved: string;
  move: string;
  risk: string;
  low: string;
  medium: string;
  high: string;
  approved: string;
  denied: string;
  allowedByRule: string;
  approvedWithEdits: string;
  notSent: string;
  retry: string;
  simulated: string;
  allCaughtUp: string;
  emptyBody: string;
  restoreSample: string;
  editHint: string;
  edited: string;
  restore: string;
  by: string;
  only: string;
  anyAgentIn: string;
  removeRule: string;
}

export interface AgentApprovalsProps {
  requests?: ApprovalRequest[];
  rules?: ApprovalRule[];
  resolved?: ResolvedEntry[];
  reviewer?: string;
  workspace?: string;
  title?: string;
  onDecision?: (decision: ApprovalDecision) => void | Promise<unknown>;
  onRuleChange?: (change: { type: "added" | "removed"; rule: ApprovalRule }) => void;
  labels?: Partial<AgentApprovalsLabels>;
  className?: string;
}
