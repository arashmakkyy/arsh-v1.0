import type { ResearchSource } from "./types";

export const SAMPLE_QUESTION = "How do Stripe and Slack release changes safely?";
export const SUGGESTIONS = [
  "What should we measure before widening a rollout?",
  "How do we clean up old feature flags?",
  "How does dual writing work in Postgres?",
];
export const QUERIES = [
  { label: "Staged rollouts", results: 16 },
  { label: "Feature flags", results: 12 },
  { label: "Online migrations", results: 9 },
  { label: "Automatic rollbacks", results: 11 },
];
const s = (id: string, title: string, domain: string, date: string, snippet: string, path: string): ResearchSource =>
  ({ id, title, domain, date, snippet, url: `https://${domain}/${path}` });
export const SOURCES: ResearchSource[] = [
  s("slack", "Deploys at Slack", "slack.engineering", "2020", "Every deploy moves through dogfood and canary stages, then widens in percentage steps while engineers watch error and latency dashboards.", "deploys-at-slack"),
  s("github", "How we ship code faster and safer with feature flags", "github.blog", "2021", "Most changes ship dark behind a flag, so deploying code and turning a feature on become separate, reversible decisions.", "feature-flags"),
  s("stripe", "Online migrations at scale", "stripe.com", "2017", "Live data moves in four steps: dual write to both stores, switch reads, switch writes, then remove the old path.", "online-migrations"),
  s("cloudflare", "Gradual deployments for Workers", "blog.cloudflare.com", "2023", "A new version can take a small share of traffic first, and the split can be raised or rolled back without a redeploy.", "gradual-deployments"),
  s("vercel", "Rolling releases", "vercel.com", "2025", "Traffic shifts to a new deployment in stages, with its metrics compared against the current version before each step.", "rolling-releases"),
  s("spotify", "Risk aware product decisions in A/B tests", "engineering.atspotify.com", "2024", "Teams define guardrail metrics up front, and a test that moves them the wrong way is stopped early.", "risk-aware-decisions"),
  s("shopify", "Resiliency planning for high traffic events", "shopify.engineering", "2021", "Load tests and game days rehearse failure well before the traffic peak, not during it.", "resiliency-planning"),
  s("airbnb", "Designing experimentation guardrails", "airbnb.tech", "2022", "Guardrails flag launches that hurt key metrics, even when the target metric improves.", "guardrails"),
  s("atlassian", "Progressive delivery", "atlassian.com", "2024", "Release to a subset of users first and widen exposure as confidence grows.", "continuous-delivery/progressive-delivery"),
  s("figma", "How our databases team lived to tell the scale", "figma.com", "2024", "Tables moved to new databases step by step, and every change stayed reversible until the final cutover.", "blog/how-figmas-databases-team-lived-to-tell-the-scale"),
  s("notion", "Lessons learned from sharding Postgres", "notion.com", "2021", "The team double wrote to the old and new databases and compared results before switching reads over.", "blog/sharding-postgres-at-notion"),
  s("supabase", "Branching", "supabase.com", "2025", "Each pull request gets its own preview database, so a schema change runs against real migrations before merge.", "docs/guides/branching"),
];
export interface AnswerBlock { kind: "lead" | "heading" | "bullet" | "para"; bold?: string; text: string; cites?: number[] }
export const ANSWER: AnswerBlock[] = [
  { kind: "lead", text: "Separate deploying code from releasing it, and widen exposure in small, reversible steps. Teams that ship risky changes safely treat every change as something they can turn off.", cites: [2, 9] },
  { kind: "heading", text: "How they roll out" },
  { kind: "bullet", bold: "Ship dark behind a flag.", text: "Code reaches production turned off, so turning it on is a separate decision you can undo in seconds.", cites: [2] },
  { kind: "bullet", bold: "Widen in stages.", text: "A deploy goes to internal users first, then a small share of production, then larger steps while error rates and latency are watched.", cites: [1, 5] },
  { kind: "bullet", bold: "Split traffic at the edge.", text: "A slice of requests can go to the new version and roll back without a redeploy.", cites: [4] },
  { kind: "heading", text: "Data changes need their own plan" },
  { kind: "para", text: "Schema and data moves are the riskiest part, because a flag cannot undo them. The common pattern is to dual write to the old and new store, switch reads, switch writes, and only then delete the old path. [3][11] Every step stays reversible until the last one. [10] Preview databases per pull request let you run the migration before it merges. [12]" },
  { kind: "para", text: "Decide the guardrail metrics before launch and stop automatically when they move the wrong way. [6][8] Rehearse the rollback in a quiet week, so the first time you use it is not during an incident. [7]" },
];
export const ANSWER_MARKDOWN = ANSWER.map((b) =>
  b.kind === "heading" ? `### ${b.text}` : `${b.kind === "bullet" ? "- " : ""}${b.bold ? `**${b.bold}** ` : ""}${b.text}${(b.cites ?? []).map((c) => `[${c}]`).join("")}`,
).join("\n\n");
