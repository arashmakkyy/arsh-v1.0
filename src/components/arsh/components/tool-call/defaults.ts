import type { ToolCallData } from "./types";

const oct = (day: string) => `2026-10-${day}`;

export const sampleGithubCall: ToolCallData = {
  id: "github-issues",
  tool: "github",
  title: "Searched web issues",
  titles: { running: "Searching web issues" },
  status: "success",
  input: {
    repo: "arsh-ui/web",
    query: "is:open label:release-blocker milestone:2.8",
    sort: "updated",
  },
  output: {
    type: "list",
    items: [
      { lead: "#1284", title: "Checkout button stays disabled after a coupon is removed", tag: "checkout" },
      { lead: "#1291", title: "Webhook retry posts a second charge after a 504", tag: "billing" },
      { lead: "#1302", title: "Session is lost after SSO sign in on iPad", tag: "auth" },
      { lead: "#1306", title: "Release notes page returns 404 on docs preview", tag: "docs" },
    ],
  },
  summary: "4 results",
  durationMs: 1180,
};

export const sampleLinearCall: ToolCallData = {
  id: "linear-project",
  tool: "linear",
  title: "Read Web 2.8 project",
  titles: { running: "Reading Web 2.8 project" },
  status: "success",
  input: { project: "Web 2.8 release", team: "WEB", include: "issues, milestones" },
  output: {
    type: "json",
    value: {
      project: "Web 2.8 release",
      lead: "Maya Chen",
      target: oct("23"),
      progress: 0.86,
      health: "at risk",
      milestones: [
        { name: "Code freeze", date: oct("20"), done: true },
        { name: "Release candidate", date: oct("22"), done: false },
      ],
      blocked: [
        {
          id: "WEB-412",
          title: "Ship the coupon fix to checkout",
          assignee: "Daniel Okafor",
          blockedBy: "arsh-ui/web#1284",
        },
        {
          id: "WEB-418",
          title: "Run migration 0047 on production",
          assignee: "Priya Raman",
          blockedBy: null,
        },
      ],
      openIssues: 7,
      doneIssues: 43,
    },
  },
  summary: "2 blocked",
  durationMs: 760,
};

export const samplePostgresCall: ToolCallData = {
  id: "postgres-migrations",
  tool: "postgres",
  title: "Checked migrations",
  titles: {
    running: "Checking migrations",
    error: "Migration query failed",
  },
  status: "success",
  input: {
    database: "app_production",
    sql: "select version, name, applied_at from schema_migrations where applied_at is null order by version",
  },
  output: {
    type: "table",
    columns: ["version", "name", "applied_at"],
    rows: [
      ["0047", "add_coupon_redemptions", null],
      ["0048", "index_orders_customer", null],
    ],
  },
  summary: "2 rows",
  durationMs: 420,
};

export const sampleSlackCall: ToolCallData = {
  id: "slack-release",
  tool: "slack",
  title: "Posted to #release",
  titles: {
    running: "Posting to #release",
    approval: "Post to #release",
    denied: "Post to #release",
  },
  status: "success",
  input: {
    channel: "#release",
    text: "2.8 is blocked by #1284 (coupon checkout) and migration 0047, still pending on production. The Oct 23 target holds if both land by Wednesday.",
  },
  output: { type: "text", text: "Posted to #release as Arsh agent." },
  summary: "1 message",
  message: "Sends as Arsh agent to 48 people in #release",
  durationMs: 610,
};

export const sampleToolCalls: ToolCallData[] = [
  sampleGithubCall,
  sampleLinearCall,
  samplePostgresCall,
  sampleSlackCall,
];
