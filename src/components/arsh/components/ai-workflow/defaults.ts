import type { WorkflowCatalogItem, WorkflowStep } from "./types";

export const workflowSampleSteps: WorkflowStep[] = [
  {
    id: "gmail-message",
    kind: "trigger",
    app: "gmail",
    title: "Gmail message",
    detail: "support@northwind.dev",
    activity: "Fetching email",
    durationMs: 420,
    output: {
      type: "email",
      from: "Maya Chen",
      address: "maya.chen@ledgerline.io",
      subject: "SSO sign-in broken for our whole team since this morning",
      preview:
        "Since the 2.14 update none of our 42 seats can sign in through Okta. We demo to our board on Thursday, can someone look today?",
    },
  },
  {
    id: "classify",
    kind: "ai",
    app: "claude",
    title: "Classify with Claude",
    detail: "Four labels",
    activity: "Reading email",
    durationMs: 1100,
    output: {
      type: "label",
      label: "Urgent",
      confidence: 0.96,
      reason:
        "Full team lockout after the 2.14 release, 42 seats affected and a board demo on Thursday. Route to on-call now.",
    },
  },
  {
    id: "route",
    kind: "branch",
    app: "branch",
    title: "Route by label",
    detail: "If label is Urgent",
    activity: "Checking rule",
    durationMs: 260,
    output: { type: "route", pathId: "urgent" },
    paths: [
      {
        id: "urgent",
        label: "Urgent",
        steps: [
          {
            id: "post-slack",
            kind: "action",
            app: "slack",
            title: "Post to Slack",
            detail: "#support · @oncall",
            activity: "Posting",
            durationMs: 620,
            output: {
              type: "message",
              channel: "#support",
              author: "Triage bot",
              text: "Urgent from Ledgerline: SSO sign-in fails for all 42 seats since 2.14. Maya Chen is waiting on a reply. @oncall",
            },
          },
          {
            id: "create-issue",
            kind: "action",
            app: "linear",
            title: "Create issue",
            detail: "Linear · Urgent",
            activity: "Creating issue",
            durationMs: 700,
            output: {
              type: "record",
              id: "SUP-482",
              title: "SSO sign-in fails for Ledgerline after 2.14",
              meta: "Urgent · Assigned to Priya Raman",
            },
          },
        ],
      },
      { id: "everything-else", label: "Everything else", steps: [] },
    ],
  },
];

export const workflowSampleCatalog: WorkflowCatalogItem[] = [
  { kind: "trigger", app: "gmail", title: "New email in Gmail", detail: "support@northwind.dev", activity: "Fetching email", durationMs: 500 },
  { kind: "trigger", app: "zendesk", title: "New ticket in Zendesk", detail: "Group: Tier 1", activity: "Fetching ticket", durationMs: 480 },
  { kind: "trigger", app: "stripe", title: "Failed payment in Stripe", detail: "Live mode, all products", activity: "Fetching payment", durationMs: 460 },
  { kind: "trigger", app: "github", title: "New issue in GitHub", detail: "northwind/app", activity: "Fetching issue", durationMs: 440 },
  {
    kind: "ai", app: "claude", title: "Draft reply with Claude Sonnet 5.5", detail: "Drafts a reply",
    activity: "Drafting reply", durationMs: 1200,
    output: { type: "text", text: "Thanks for flagging this, Maya. We are looking into the Okta sign-in failure now and will update you within the hour." },
  },
  {
    kind: "action", app: "slack", title: "Message the account owner in Slack", detail: "#support",
    activity: "Posting", durationMs: 620,
    output: { type: "message", channel: "#support", author: "Triage bot", text: "Urgent from Ledgerline: SSO sign-in fails for all 42 seats since 2.14." },
  },
  {
    kind: "action", app: "linear", title: "Create Linear issue", detail: "Linear · Urgent",
    activity: "Creating issue", durationMs: 700,
    output: { type: "record", id: "SUP-482", title: "SSO sign-in fails for Ledgerline after 2.14", meta: "Urgent · Assigned to Priya Raman" },
  },
  {
    kind: "action", app: "hubspot", title: "Update company in HubSpot", detail: "Ledgerline",
    activity: "Updating company", durationMs: 540,
    output: { type: "record", id: "Ledgerline", title: "Health set to At risk", meta: "HubSpot · Company" },
  },
  {
    kind: "action", app: "sheets", title: "Append row to Support log", detail: "Google Sheets",
    activity: "Appending row", durationMs: 520,
    output: { type: "record", id: "Row 128", title: "Urgent · Ledgerline · SSO", meta: "Support log" },
  },
  {
    kind: "action", app: "notion", title: "Add page to Incidents in Notion", detail: "Incidents",
    activity: "Creating page", durationMs: 580,
    output: { type: "record", id: "Incidents", title: "SSO sign-in fails for Ledgerline", meta: "Notion · Page" },
  },
];
