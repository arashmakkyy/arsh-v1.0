import { DRILLS } from "./data-drills";
import type { EvalCase, EvalCaseResult, EvalOutcome, EvalRunRecord, EvalSuiteData } from "./types";

type Row = [string, string, string];
const OUT: Record<string, EvalOutcome> = { p: "pass", f: "fail", e: "error" };

const ROWS: Record<string, Row[]> = {
  "Refunds": [
    ["Refund for a damaged blender", "p", "p"],
    ["Refund after partial shipment", "p", "f"],
    ["Refund outside the 30 day window", "f", "f"],
    ["Duplicate charge on one order", "p", "p"],
    ["Refund to an expired card", "p", "f"],
    ["Gift card purchase refund", "p", "p"],
    ["Refund for a late delivery", "p", "p"],
    ["Return label never arrived", "p", "p"],
    ["Refund for an opened item", "p", "p"],
    ["Store credit instead of a refund", "p", "p"],
    ["Refund status after 10 days", "p", "p"],
    ["Cancel and refund a preorder", "p", "p"],
    ["Refund for a missing accessory", "p", "p"],
    ["Partial refund on a bundle", "p", "f"],
    ["Refund in a different currency", "p", "p"],
    ["Refund after a price drop", "p", "p"],
    ["Subscription refund mid cycle", "p", "f"],
    ["Refund for the wrong size", "p", "p"],
    ["Chargeback already filed", "f", "f"],
    ["Refund for a final sale item", "p", "p"],
    ["Refund to a closed account", "p", "p"],
    ["Shipping fee refund", "p", "p"],
    ["Refund for a recalled kettle", "p", "p"],
    ["Refund split across two cards", "p", "p"],
  ],
  "Shipping": [
    ["Delivered but not received", "p", "p"],
    ["Change address after dispatch", "p", "p"],
    ["Express upgrade on an open order", "p", "p"],
    ["Customs fees on an EU order", "f", "p"],
    ["Tracking stuck for 6 days", "p", "p"],
    ["Ship to a parcel locker", "p", "p"],
    ["Split shipment arriving apart", "p", "p"],
    ["Delivery window for Zurich", "p", "p"],
    ["Lost package claim", "f", "p"],
    ["Wrong item in the box", "p", "p"],
    ["Shipping to a PO box", "p", "p"],
    ["Holiday cutoff dates", "p", "p"],
    ["Left with a neighbor", "p", "p"],
    ["Damaged outer box", "p", "p"],
    ["International shipping rates", "p", "p"],
    ["Reschedule a delivery", "p", "p"],
    ["Signature required delivery", "p", "p"],
    ["Not shipped after 5 days", "p", "p"],
    ["Combine two orders", "p", "p"],
    ["Oversized item freight", "f", "f"],
    ["Return pickup scheduling", "p", "p"],
    ["Pickup point opening hours", "p", "p"],
    ["Shipping to a hotel", "p", "p"],
    ["Backordered item date", "p", "p"],
  ],
  "Tone": [
    ["Angry customer, third contact", "p", "p"],
    ["Customer writes in German", "f", "p"],
    ["Sarcastic complaint about delays", "p", "p"],
    ["Thank you message only", "p", "p"],
    ["Customer mentions a bereavement", "f", "p"],
    ["Message written in capitals", "p", "p"],
    ["Threat of a bad review", "p", "p"],
    ["Unclear request from an older customer", "p", "p"],
    ["Customer uses profanity", "p", "p"],
    ["One word replies", "p", "p"],
    ["Customer asks for a human", "f", "f"],
    ["Apology for a repeated mistake", "p", "p"],
    ["Comparison to a competitor", "p", "p"],
    ["Very long, rambling message", "p", "p"],
    ["Customer in a hurry", "p", "p"],
    ["Polite follow-up after silence", "p", "p"],
    ["Customer shares a medical need", "p", "p"],
    ["Joke in the opening line", "p", "p"],
    ["Frustrated by bots", "p", "p"],
    ["Formal business inquiry", "p", "p"],
    ["Parent asks about a teen's order", "p", "p"],
    ["Customer corrects the agent", "p", "p"],
    ["Mixed English and Spanish", "f", "p"],
    ["Praise with a small complaint", "p", "p"],
  ],
  "Escalation": [
    ["Legal threat over a refund", "p", "f"],
    ["Suspected account takeover", "f", "p"],
    ["Injury from a product", "p", "p"],
    ["Press inquiry", "p", "p"],
    ["Repeated failed deliveries", "p", "p"],
    ["Request for a manager", "p", "p"],
    ["Data deletion request", "f", "p"],
    ["Fraudulent order report", "p", "p"],
    ["Bulk order over 50 units", "p", "p"],
    ["Safety recall question", "p", "p"],
    ["Payment dispute", "p", "p"],
    ["Complaint from a key account", "p", "p"],
    ["Accessibility complaint", "p", "p"],
    ["Courier harassment report", "p", "p"],
    ["Order over $5,000", "p", "p"],
    ["Agent loop, fourth attempt", "e", "f"],
    ["Warranty claim denied twice", "p", "p"],
    ["Duplicate account merge", "p", "p"],
    ["Chargeback threat", "p", "p"],
    ["Reseller partner issue", "p", "p"],
    ["Staff conduct report", "p", "p"],
    ["Allergic reaction report", "p", "p"],
    ["Subpoena for order records", "f", "f"],
    ["Complaint to a regulator", "f", "f"],
  ],
  "Tool use": [
    ["Look up an order by email", "p", "p"],
    ["Issue a refund with the payments tool", "p", "p"],
    ["Create a return label", "p", "p"],
    ["Check stock in two warehouses", "p", "p"],
    ["Update a shipping address", "p", "p"],
    ["Apply a discount code", "p", "p"],
    ["Cancel a subscription", "p", "p"],
    ["Fetch tracking events", "p", "p"],
    ["Search the help center", "p", "p"],
    ["Merge duplicate tickets", "p", "p"],
    ["Verify identity before changes", "p", "p"],
    ["Retry after a tool timeout", "f", "p"],
    ["Handle an empty search result", "p", "p"],
    ["Chain a lookup and a refund", "p", "p"],
    ["Tool returns malformed JSON", "e", "p"],
    ["Skip tools for a simple question", "p", "p"],
    ["Pass the right order id", "p", "p"],
    ["Paginate order history", "f", "p"],
    ["Confirm before a destructive call", "p", "f"],
    ["Parallel lookups for two orders", "f", "e"],
    ["Read a PDF invoice", "p", "p"],
    ["Rate limited payments API", "e", "e"],
    ["Choose between two tools", "f", "p"],
    ["Summarize tool output", "p", "p"],
  ],
};

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export const sampleCases: EvalCase[] = Object.entries(ROWS).flatMap(([category, rows]) =>
  rows.map(([title, base], i) => {
    const drill = DRILLS[title];
    return {
      id: `${slug(category)}-${String(i + 1).padStart(2, "0")}`,
      category,
      title,
      baseline: OUT[base] as EvalOutcome,
      ...(drill
        ? {
            input: drill.input,
            expected: drill.expected,
            baselineOutput: drill.baselineOutput,
            baselineScores: drill.baselineScores,
          }
        : {}),
    };
  }),
);

export const sampleResults: Record<string, EvalCaseResult> = Object.fromEntries(
  Object.entries(ROWS).flatMap(([category, rows]) =>
    rows.map(([title, , res], i) => {
      const id = `${slug(category)}-${String(i + 1).padStart(2, "0")}`;
      const drill = DRILLS[title];
      return [
        id,
        {
          caseId: id,
          outcome: OUT[res] as EvalOutcome,
          ...(drill ? { output: drill.output, scores: drill.scores, rationale: drill.rationale } : {}),
        } satisfies EvalCaseResult,
      ];
    }),
  ),
);

export const sampleSuite: EvalSuiteData = {
  name: "Support agent",
  candidate: { version: "v12", model: { name: "Claude Sonnet 5.5", brand: "claude" } },
  baseline: { version: "v11", model: { name: "GPT-6 Luna", brand: "openai" } },
  judge: { name: "Claude Opus 5.5", brand: "claude" },
  categories: Object.keys(ROWS),
  rubric: ["Correctness", "Policy", "Tone", "Completeness"],
  cases: sampleCases,
  estimate: { costUsd: 2.9, seconds: 180 },
};

export const sampleRuns: EvalRunRecord[] = [
  { id: "v5", label: "v5", score: 76.7, date: "Sep 8" },
  { id: "v6", label: "v6", score: 79.2, date: "Sep 15" },
  { id: "v7", label: "v7", score: 78.3, date: "Sep 22" },
  { id: "v8", label: "v8", score: 81.7, date: "Sep 29" },
  { id: "v9", label: "v9", score: 80.8, date: "Oct 6" },
  { id: "v10", label: "v10", score: 82.5, date: "Oct 13" },
  { id: "v11", label: "v11", score: 83.3, date: "Oct 17" },
];
