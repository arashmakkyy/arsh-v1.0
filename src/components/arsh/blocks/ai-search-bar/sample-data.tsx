import { FileText } from "lucide-react";
import {
  ClaudeLogo,
  FigmaLogo,
  LinearLogo,
  NotionLogo,
  RaycastLogo,
  ShopifyLogo,
  SupabaseLogo,
  VercelLogo,
} from "./brand-icons";
import type {
  AiSearchAnswerEvent,
  AiSearchAnswerRequest,
  AiSearchGroup,
  AiSearchResult,
} from "./types";

export const SAMPLE_GROUPS: AiSearchGroup[] = [
  { id: "docs", label: "Docs", icon: <FileText size={16} /> },
  { id: "customers", label: "Customers" },
  {
    id: "issues",
    label: "Issues",
    source: { name: "Linear", mark: <LinearLogo size={12} /> },
  },
];

export const SAMPLE_MODEL = { name: "Claude Sonnet 5.5", mark: <ClaudeLogo size={14} /> };
export const SAMPLE_RECENT = ["webhook retries", "Figma", "AUTH-912"];
export const SAMPLE_SUGGESTIONS = [
  "How do I set up SAML SSO?",
  "How do I rotate an API key?",
  "Why did retries stop?",
];

interface SampleResult extends AiSearchResult {
  keywords: string;
}

const doc = (id: string, title: string, description: string, keywords: string, meta = "Guide"): SampleResult =>
  ({ id, group: "docs", title, description, meta, keywords });
const customer = (id: string, title: string, description: string, meta: string, keywords: string, icon: SampleResult["icon"]): SampleResult =>
  ({ id, group: "customers", title, description, meta, keywords, icon });
const issue = (id: string, title: string, description: string, status: string, keywords: string): SampleResult =>
  ({ id, group: "issues", title, description, status, keywords });

export const SAMPLE_RESULTS: SampleResult[] = [
  doc("doc-webhook-retries", "Webhook retries and backoff", "Webhooks", "webhook retries backoff delivery failed"),
  doc("doc-replaying", "Replaying failed events", "Webhooks", "webhook retries replay events delivery log resend"),
  doc("doc-verifying", "Verifying webhook signatures", "Security", "signatures security"),
  doc("doc-saml", "SAML single sign-on", "Security", "saml sso okta entra google workspace metadata login"),
  doc("doc-enforcing-sso", "Enforcing SSO for a workspace", "Admin", "sso saml workspace admin enforce login"),
  doc("doc-scim", "SCIM provisioning with Okta", "Security", "scim okta provisioning sso deprovision"),
  doc("doc-rotating-keys", "Rotating API keys", "Security", "api keys rotate rotation revoke roll"),
  doc("doc-rate-limits", "Rate limits", "API reference", "api rate limits 429", "API"),
  doc("doc-plans", "Plans and seat limits", "Billing", "billing plans seats limits downgrade"),
  customer("cust-vercel", "Vercel", "Enterprise · Maya Chen", "$412k ARR", "webhook retries reported enterprise", <VercelLogo size={16} />),
  customer("cust-shopify", "Shopify", "Enterprise · Sam Rivera", "$520k ARR", "webhook enterprise", <ShopifyLogo size={16} />),
  customer("cust-supabase", "Supabase", "Scale · Jonas Weber", "$96k ARR", "webhook scale", <SupabaseLogo size={16} />),
  customer("cust-notion", "Notion", "Enterprise · Daniel Okafor", "$386k ARR", "saml sso enterprise rollout", <NotionLogo size={16} />),
  customer("cust-figma", "Figma", "Enterprise · Priya Raman", "$298k ARR", "sso enterprise design", <FigmaLogo size={16} />),
  customer("cust-raycast", "Raycast", "Scale · Lea Martin", "$54k ARR", "api keys rotate scale", <RaycastLogo size={16} />),
  issue("issue-api-2481", "Retries stop after a 410 response", "API-2481", "In progress", "webhook retries 410 stop"),
  issue("issue-api-2463", "Backoff ignores the Retry-After header", "API-2463", "Done", "webhook backoff retry-after header"),
  issue("issue-api-2390", "Show next retry time in delivery logs", "API-2390", "Todo", "webhook retry delivery logs"),
  issue("issue-auth-912", "Okta login loops back to sign-in", "AUTH-912", "In review", "saml sso okta login sign-in"),
  issue("issue-auth-874", "SCIM deprovisioning leaves sessions active", "AUTH-874", "In progress", "scim sso sessions deprovision"),
  issue("issue-api-2502", "Revoked keys keep working for 24 hours", "API-2502", "Backlog", "api keys revoked rotate"),
  issue("issue-bill-311", "Seat count off by one after a downgrade", "BILL-311", "Todo", "billing seats downgrade"),
  issue("issue-api-2477", "429s on the replay endpoint during bursts", "API-2477", "Todo", "replay endpoint 429 bursts webhook"),
];

const CURATED: Record<string, string[]> = {
  "webhook retries": ["doc-webhook-retries", "doc-replaying", "doc-verifying", "cust-vercel", "cust-shopify", "cust-supabase", "issue-api-2481", "issue-api-2463", "issue-api-2390"],
  "how do i set up saml sso?": ["doc-saml", "doc-enforcing-sso", "doc-scim", "cust-notion", "cust-figma", "issue-auth-912", "issue-auth-874"],
  "how do i rotate an api key?": ["doc-rotating-keys", "cust-raycast", "issue-api-2502"],
  "why did retries stop?": ["issue-api-2481"],
};

const STOPWORDS = new Set(["how", "why", "what", "when", "do", "does", "did", "i", "a", "an", "the", "to", "of", "for", "in", "on", "is", "it", "my", "me", "set", "up"]);

export function queryTokens(query: string): string[] {
  return query.toLowerCase().split(/[^a-z0-9-]+/).filter((t) => t.length >= 2 && !STOPWORDS.has(t));
}

function tokenScore(token: string, text: string, weight: number): number {
  const words = text.toLowerCase().split(/[^a-z0-9-]+/).filter(Boolean);
  let best = 0;
  for (const word of words) {
    if (word === token) best = Math.max(best, 3);
    else if (Math.min(word.length, token.length) >= 4 && (word.startsWith(token) || token.startsWith(word))) best = Math.max(best, 2);
    else if (word.includes(token) || token.includes(word)) best = Math.max(best, 1);
  }
  return best * weight;
}

export function sampleSearch(query: string): AiSearchResult[] {
  const curated = CURATED[query.trim().toLowerCase()];
  if (curated) {
    return curated
      .map((id) => SAMPLE_RESULTS.find((r) => r.id === id))
      .filter((r): r is SampleResult => Boolean(r));
  }
  const tokens = queryTokens(query);
  if (tokens.length === 0) return [];
  const scored = SAMPLE_RESULTS.map((result, index) => {
    let score = 0;
    for (const token of tokens) {
      score += tokenScore(token, result.title, 1);
      score += tokenScore(token, result.keywords, 0.66);
      score += tokenScore(token, `${result.description ?? ""} ${result.meta ?? ""}`, 0.34);
    }
    return { result, score, index };
  }).filter((entry) => entry.score > 0);
  scored.sort((a, b) => b.score - a.score || a.index - b.index);
  const perGroup = new Map<string, number>();
  return scored
    .filter(({ result }) => {
      const count = perGroup.get(result.group) ?? 0;
      if (count >= 3) return false;
      perGroup.set(result.group, count + 1);
      return true;
    })
    .map(({ result }) => result);
}

const ANSWERS: Array<{ match: RegExp; ids: string[]; text: string }> = [
  {
    match: /webhook|retr/i,
    ids: ["doc-webhook-retries", "issue-api-2481", "cust-vercel", "doc-replaying"],
    text: "Failed deliveries are retried 8 times over about 3 days, with exponential backoff starting at 30 seconds [1]. Right now a 410 response stops retries early. The fix is in progress in API-2481 [2], first reported by Vercel on October 24 [3]. To resend sooner, replay the event from the delivery log or call `POST /v1/events/:id/replay` [4].",
  },
  {
    match: /saml|sso/i,
    ids: ["doc-saml", "doc-enforcing-sso", "issue-auth-912", "cust-notion"],
    text: "Workspace admins turn on SAML in Settings, Security, then paste the metadata URL from Okta, Entra ID or Google Workspace [1]. Run one test login before you enforce SSO, and keep one owner on email login as a break glass account [2]. If Okta logins loop back to the sign-in page, that is AUTH-912, now in review [3]. Notion finished the same rollout on October 14 [4].",
  },
  {
    match: /rotate|api key/i,
    ids: ["doc-rotating-keys", "issue-api-2502", "cust-raycast"],
    text: "Create a second key in Settings, API keys, deploy it everywhere, then revoke the old one; both keys work in the meantime [1]. Revoked keys currently keep working for up to 24 hours, tracked in API-2502, so revoke early if a key leaked [2]. Raycast rotates every 90 days with `POST /v1/keys/:id/roll` [3].",
  },
];

const sleep = (ms: number, signal: AbortSignal) =>
  new Promise<void>((resolve) => {
    const timer = setTimeout(resolve, ms);
    signal.addEventListener("abort", () => { clearTimeout(timer); resolve(); }, { once: true });
  });

export async function* sampleAnswer(
  request: AiSearchAnswerRequest,
): AsyncIterable<AiSearchAnswerEvent> {
  const { query, results, signal } = request;
  const scripted = ANSWERS.find((a) => a.match.test(query) && a.ids.some((id) => results.some((r) => r.id === id)));
  let ids: string[] = [];
  let text: string;
  if (scripted && !/why did retries stop/i.test(query)) {
    ids = scripted.ids.filter((id) => results.some((r) => r.id === id));
    text = scripted.text;
  } else if (results.length > 0) {
    ids = [results[0]!.id];
    text = `There is no single answer to that yet. The closest matches are ${results[0]!.title} [1]. Open one below, or ask a more specific question.`;
  } else {
    text = `Nothing in your docs, customers or issues mentions “${query}”. Try a broader term, or ask in #support where the team can pick it up.`;
  }
  yield { type: "sources", ids };
  await sleep(550, signal);
  const words = text.split(/(?<=\s)/);
  let index = 0;
  while (index < words.length && !signal.aborted) {
    const take = 3 + Math.floor(Math.random() * 6);
    yield { type: "text", text: words.slice(index, index + take).join("") };
    index += take;
    await sleep(34, signal);
  }
}
