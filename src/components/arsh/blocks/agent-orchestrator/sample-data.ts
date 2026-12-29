import type { OrchestratorSubtask } from "./types";

export const sampleGoal = "Compare pricing across four competitors";

export const samplePlan: OrchestratorSubtask[] = [
  {
    id: "notewise",
    title: "Notewise seat pricing",
    instruction: "Compare Notewise seat pricing and limits with our Team plan",
    workerId: "sonnet",
  },
  {
    id: "paperlane",
    title: "Paperlane free tier",
    instruction: "Check what the Paperlane free tier includes and caps",
    workerId: "haiku",
  },
  {
    id: "quillstack",
    title: "Quillstack discounts",
    instruction: "Find the Quillstack annual discount and trial terms",
    workerId: "gemini",
  },
  {
    id: "driftboard",
    title: "Driftboard add-ons",
    instruction: "Map the Driftboard business tier and its paid add-ons",
    workerId: "gpt",
  },
];

export interface ScriptStep {
  tool: string;
  target?: string;
  ms: number;
  detail?: string;
  output: string;
  tokens: number;
  cost: number;
  error?: string;
  retryMs?: number;
}

export interface LaneScript {
  steps: ScriptStep[];
  result: string;
}

/** Scripted sample lanes; token and cost increments sum to the lane totals. */
export const sampleScripts: Record<string, LaneScript> = {
  notewise: {
    result:
      "Notewise undercuts our Team plan by $2 per seat and adds unlimited guests.",
    steps: [
      {
        tool: "Web search",
        target: "notewise pricing per seat 2026",
        ms: 1500,
        detail: "6 results",
        output:
          "The pricing page and a September changelog post are the top results",
        tokens: 6200,
        cost: 0.016,
      },
      {
        tool: "Fetch page",
        target: "notewise.io/pricing",
        ms: 2300,
        detail: "Read 3,140 words",
        output:
          "Team is $10 per seat on yearly billing and includes unlimited guests",
        tokens: 12800,
        cost: 0.033,
      },
      {
        tool: "Read file",
        target: "docs/pricing.md",
        ms: 1600,
        detail: "Read 212 lines",
        output: "Our Team plan is $12 per seat and caps guests at ten",
        tokens: 7100,
        cost: 0.018,
      },
      {
        tool: "Write findings",
        ms: 1900,
        output:
          "Notewise undercuts our Team plan by $2 per seat and adds unlimited guests",
        tokens: 5100,
        cost: 0.012,
      },
    ],
  },
  paperlane: {
    result: "Paperlane fits 5 members on its free plan where ours stops at 3.",
    steps: [
      {
        tool: "Fetch page",
        target: "paperlane.com/pricing",
        ms: 1900,
        detail: "Read 2,260 words",
        output: "The free plan lists five members and three projects",
        tokens: 8400,
        cost: 0.001,
      },
      {
        tool: "Web search",
        target: "paperlane free plan limits",
        ms: 1400,
        detail: "4 results",
        output: "A help article confirms the free plan has no guest seats",
        tokens: 4900,
        cost: 0.0004,
      },
      {
        tool: "Read file",
        target: "docs/pricing.md",
        ms: 1300,
        detail: "Read 212 lines",
        output: "Our free plan stops at three members and two projects",
        tokens: 3600,
        cost: 0.0003,
      },
      {
        tool: "Write findings",
        ms: 1600,
        output: "Paperlane fits 5 members on its free plan where ours stops at 3",
        tokens: 2600,
        cost: 0.0003,
      },
    ],
  },
  quillstack: {
    result:
      "Quillstack leads with a 20 percent yearly saving, and we never show ours.",
    steps: [
      {
        tool: "Web search",
        target: "quillstack annual billing discount",
        ms: 1400,
        detail: "5 results",
        output: "The annual plan page mentions a 20 percent saving",
        tokens: 6900,
        cost: 0.003,
      },
      {
        tool: "Fetch page",
        target: "quillstack.dev/pricing",
        ms: 1300,
        output: "The page returned 503 Service Unavailable",
        tokens: 6300,
        cost: 0.002,
        error: "The page returned 503 Service Unavailable",
        retryMs: 2000,
      },
      {
        tool: "Fetch page",
        target: "quillstack.dev/pricing",
        ms: 1700,
        detail: "Read 1,980 words",
        output: "Yearly billing saves 20 percent and the trial runs 30 days",
        tokens: 9800,
        cost: 0.004,
      },
      {
        tool: "Write findings",
        ms: 1500,
        output:
          "Quillstack leads with a 20 percent yearly saving, and we never show ours",
        tokens: 5900,
        cost: 0.003,
      },
    ],
  },
  driftboard: {
    result: "Driftboard sells SSO as a $4 add-on, while ours needs a sales call.",
    steps: [
      {
        tool: "Web search",
        target: "driftboard business plan sso",
        ms: 1400,
        detail: "7 results",
        output: "SSO appears as an add-on on the business tier page",
        tokens: 7100,
        cost: 0.003,
      },
      {
        tool: "Fetch page",
        target: "driftboard.app/pricing",
        ms: 2100,
        detail: "Read 2,710 words",
        output: "SSO is a $4 add-on per seat, and audit logs are included",
        tokens: 9200,
        cost: 0.005,
      },
      {
        tool: "Read file",
        target: "docs/pricing.md",
        ms: 1400,
        detail: "Read 212 lines",
        output: "Our SSO is only available through a sales call today",
        tokens: 4800,
        cost: 0.002,
      },
      {
        tool: "Write findings",
        ms: 1700,
        output:
          "Driftboard sells SSO as a $4 add-on, while ours needs a sales call",
        tokens: 3600,
        cost: 0.002,
      },
    ],
  },
};

export const sampleSummary =
  "We charge more than Notewise and Quillstack for a smaller package, " +
  "and our free plan is the tightest of the five. Three changes would close the gap:\n" +
  "- Cut Team to $10 per seat on yearly billing to match Notewise.\n" +
  "- Raise the free plan from 3 to 5 members, as Paperlane does.\n" +
  "- Show the yearly saving on the page and sell SSO as a paid add-on.";

/** Lead planning and summary usage, counted in the totals only. */
export const leadUsage = { tokens: 15400, cost: 0.085 };
