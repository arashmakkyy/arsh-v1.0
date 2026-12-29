import type { ComposerModel, Suggestion } from "./types";

export const sampleSuggestions: Suggestion[] = [
  {
    id: "summarize-launch",
    label: "Summarize the Q4 launch plan",
    prompt: "/summarize @Q4 launch plan and list the open risks",
    icon: "summary",
  },
  {
    id: "draft-priya",
    label: "Draft a reply to Priya",
    prompt: "Draft a short reply to Priya about the annual discount on the Team plan",
    icon: "draft",
  },
  {
    id: "explain-bug",
    label: "Explain the checkout retry bug",
    prompt: "/explain why @checkout.tsx can charge a card twice on a slow network",
    icon: "bug",
  },
];

export const sampleModels: ComposerModel[] = [
  {
    id: "claude-opus-5-5",
    name: "Claude Opus 5.5",
    short: "Opus 5.5",
    note: "Flagship for complex work",
    mark: "claude",
    defaultEffort: "medium",
  },
  {
    id: "claude-sonnet-5-5",
    name: "Claude Sonnet 5.5",
    short: "Sonnet 5.5",
    note: "Everyday coding and agents",
    mark: "claude",
    defaultEffort: "medium",
  },
  {
    id: "claude-haiku-5-5",
    name: "Claude Haiku 5.5",
    short: "Haiku 5.5",
    note: "Fastest for quick answers",
    mark: "claude",
    defaultEffort: "low",
  },
  {
    id: "gpt-6-1-sol",
    name: "GPT-6.1 Sol",
    short: "GPT-6.1 Sol",
    note: "OpenAI, released Sep 29",
    mark: "openai",
    defaultEffort: "medium",
  },
  {
    id: "gemini-4-argon",
    name: "Gemini 4 Argon",
    short: "Gemini 4 Argon",
    note: "Google, 2M context",
    mark: "gemini",
    defaultEffort: "high",
  },
];

export interface CommandOption {
  id: string;
  name: string;
  note: string;
  icon: "summary" | "translate" | "explain" | "fix";
}

export const sampleCommands: CommandOption[] = [
  { id: "summarize", name: "/summarize", note: "Condense text or a file into key points", icon: "summary" },
  { id: "translate", name: "/translate", note: "Translate into another language", icon: "translate" },
  { id: "explain", name: "/explain", note: "Walk through code or an idea step by step", icon: "explain" },
  { id: "fix", name: "/fix", note: "Find and fix a bug in the code", icon: "fix" },
];

export interface MentionOption {
  id: string;
  name: string;
  note: string;
  group: "files" | "docs";
  mark?: "notion" | "linear" | "figma";
}

export const sampleMentions: MentionOption[] = [
  { id: "checkout-tsx", name: "checkout.tsx", note: "src/app/checkout", group: "files" },
  { id: "pricing-q4-csv", name: "pricing-q4.csv", note: "data/finance", group: "files" },
  { id: "brand-guidelines-pdf", name: "brand-guidelines.pdf", note: "Design, 4.8 MB", group: "files" },
  { id: "q4-launch-plan", name: "Q4 launch plan", note: "Notion, edited Oct 18", group: "docs", mark: "notion" },
  { id: "checkout-retries", name: "Checkout retries", note: "Linear, ENG-2481", group: "docs", mark: "linear" },
  { id: "checkout-flow-v3", name: "Checkout flow v3", note: "Figma, edited Oct 16", group: "docs", mark: "figma" },
];

/** Simulated replies keyed by the suggestion prompts; generic fallback otherwise. */
export function simulatedReply(text: string): string {
  const t = text.toLowerCase();
  if (t.includes("q4 launch plan")) {
    return "The Q4 launch moves the self-serve tier to November 12, with the new pricing landing a week earlier on November 5. The main open risk is the checkout migration, which still needs a load test before the code freeze on October 30.";
  }
  if (t.includes("priya")) {
    return "Here is a draft: \u201cThanks for the detailed notes, Priya. We will keep the annual discount on the Team plan at 20 percent and revisit seat minimums after the November 12 review.\u201d";
  }
  if (t.includes("checkout") && (t.includes("twice") || t.includes("charge"))) {
    return "When the first request times out, checkout.tsx retries the payment without the original idempotency key, so a slow network can produce a second charge. Reusing that key on every retry makes the processor return the first result instead of charging again.";
  }
  return "Here is a first pass: I would start by checking the current state, make the smallest change that moves it forward, and verify the result before widening the scope. Tell me which part to dig into and I will go deeper.";
}

export const DICTATION_TEXT =
  "Move the launch review to Thursday, October 29, and ask Priya to bring the updated pricing numbers.";
