import type { ApprovalRequest, ApprovalRule, ResolvedEntry } from "./types";

const ago = (minutes: number) => new Date(Date.now() - minutes * 60_000).toISOString();
const at = (time: string) => {
  const [h, m] = time.split(":").map(Number);
  const d = new Date();
  d.setHours(h ?? 0, m ?? 0, 0, 0);
  return d.toISOString();
};

export function sampleRequests(): ApprovalRequest[] {
  return [
    {
      id: "req-deploy-web",
      agent: { id: "deploy", name: "Deploy agent", model: "Claude Opus 5.5", provider: "anthropic" },
      tool: { id: "vercel.deploy", name: "Vercel", action: "Deploy to production", brand: "vercel" },
      title: "Run `vercel deploy --prod`",
      summary: "Deploy northwind-web to production",
      reason: "All 214 checks passed. The release window is open.",
      args: [
        { key: "project", label: "Project", value: "northwind-web", mono: true },
        { key: "commit", label: "Commit", value: "8f3c2a1 Ship pricing v3", mono: true, editable: false },
        { key: "target", label: "Target", value: "production", mono: true },
        { key: "regions", label: "Regions", value: "fra1, iad1", mono: true },
      ],
      risk: "high",
      requestedAt: ago(2),
    },
    {
      id: "req-email-dana",
      agent: { id: "support", name: "Support agent", model: "GPT-6 Luna", provider: "openai" },
      tool: { id: "gmail.send", name: "Gmail", action: "Send email", brand: "gmail" },
      title: "Send an email with Gmail",
      summary: "Email Dana about her refund",
      reason: "Dana asked for an update twice today, and the refund cleared in Stripe at 13:52.",
      args: [
        { key: "to", label: "To", value: "dana@halcyon.studio" },
        { key: "subject", label: "Subject", value: "Your refund for order #48213" },
        {
          key: "body",
          label: "Body",
          value:
            "Hi Dana, I have refunded $129.00 to your Visa ending 4242. It usually arrives in 5 to 10 business days.",
          multiline: true,
        },
      ],
      risk: "medium",
      requestedAt: ago(5),
    },
    {
      id: "req-move-plans",
      agent: { id: "data", name: "Data agent", model: "Gemini 4 Argon", provider: "google" },
      tool: { id: "postgresql.update", name: "PostgreSQL", action: "Update rows", brand: "postgresql" },
      title: "`UPDATE` 1,284 rows in PostgreSQL",
      summary: "Move 1,284 legacy plans to team",
      reason: "Moves legacy team plans to the new plan before the 02:00 billing run.",
      args: [
        { key: "database", label: "Database", value: "billing-prod", mono: true },
        {
          key: "statement",
          label: "Statement",
          value: "UPDATE subscriptions SET plan = 'team' WHERE plan = 'team_legacy';",
          mono: true,
          multiline: true,
        },
        { key: "rows", label: "Rows", value: "1,284", mono: true, editable: false },
      ],
      risk: "high",
      requestedAt: ago(11),
    },
    {
      id: "req-deploy-docs",
      agent: { id: "deploy", name: "Deploy agent", model: "Claude Opus 5.5", provider: "anthropic" },
      tool: { id: "vercel.deploy", name: "Vercel", action: "Deploy to production", brand: "vercel" },
      title: "Run `vercel deploy --prod`",
      summary: "Publish northwind-docs",
      reason: "The pricing v3 docs are reviewed and should ship with the web release.",
      args: [
        { key: "project", label: "Project", value: "northwind-docs", mono: true },
        { key: "commit", label: "Commit", value: "c41d9e7 Update pricing pages", mono: true, editable: false },
        { key: "target", label: "Target", value: "production", mono: true },
        { key: "regions", label: "Regions", value: "fra1", mono: true },
      ],
      risk: "medium",
      requestedAt: ago(13),
    },
    {
      id: "req-close-dupes",
      agent: { id: "triage", name: "Triage agent", model: "Claude Haiku 5.5", provider: "anthropic" },
      tool: { id: "linear.close", name: "Linear", action: "Close issues", brand: "linear" },
      title: "Close 6 issues in Linear",
      summary: "Close 6 duplicates of WEB-398",
      reason: "All six report the Safari checkout bug that WEB-398 fixed in v2.14.",
      args: [
        { key: "issues", label: "Issues", value: "WEB-412, WEB-418, WEB-421, WEB-427, WEB-433, WEB-440", mono: true },
        { key: "closeAs", label: "Close as", value: "Duplicate of WEB-398" },
        { key: "comment", label: "Comment", value: "Fixed by WEB-398, shipped in v2.14.", multiline: true },
      ],
      risk: "low",
      requestedAt: ago(16),
    },
  ];
}

export function sampleRules(): ApprovalRule[] {
  return [
    {
      id: "rule-github-pr",
      tool: { id: "github.pull-request", name: "GitHub", action: "Open pull requests", brand: "github" },
      scope: "agent",
      agent: { id: "deploy", name: "Deploy agent" },
    },
    {
      id: "rule-linear-read",
      tool: { id: "linear.read", name: "Linear", action: "Read issues", brand: "linear" },
      scope: "workspace",
    },
  ];
}

export function sampleResolved(): ResolvedEntry[] {
  return [
    {
      id: "res-refund",
      agentName: "Support agent",
      tool: { id: "stripe.refund", name: "Stripe", action: "Refund payment", brand: "stripe" },
      summary: "Refund $129.00 on order #48213",
      outcome: "approved",
      decidedBy: "Emma Collins",
      decidedAt: at("13:52"),
    },
    {
      id: "res-delete-events",
      agentName: "Data agent",
      tool: { id: "postgresql.delete", name: "PostgreSQL", action: "Delete rows", brand: "postgresql" },
      summary: "Delete events older than January 2025",
      outcome: "denied",
      decidedBy: "Marcus Johnson",
      decidedAt: at("13:41"),
    },
    {
      id: "res-read-issues",
      agentName: "Triage agent",
      tool: { id: "linear.read", name: "Linear", action: "Read issues", brand: "linear" },
      summary: "Read 14 issues in northwind-web",
      outcome: "allowed",
      decidedBy: "Triage agent",
      decidedAt: at("13:30"),
    },
    {
      id: "res-open-pr",
      agentName: "Deploy agent",
      tool: { id: "github.pull-request", name: "GitHub", action: "Open pull requests", brand: "github" },
      summary: "Open pull request #2143",
      outcome: "allowed",
      decidedBy: "Deploy agent",
      decidedAt: at("12:58"),
    },
    {
      id: "res-deploy-api",
      agentName: "Deploy agent",
      tool: { id: "vercel.deploy", name: "Vercel", action: "Deploy to production", brand: "vercel" },
      summary: "Deploy northwind-api to production",
      outcome: "approved",
      edited: true,
      decidedBy: "Emma Collins",
      decidedAt: at("11:20"),
    },
    {
      id: "res-email-leo",
      agentName: "Support agent",
      tool: { id: "gmail.send", name: "Gmail", action: "Send email", brand: "gmail" },
      summary: "Email leo@brightpath.io about invoice 1042",
      outcome: "denied",
      decidedBy: "Emma Collins",
      decidedAt: at("10:05"),
    },
  ];
}
