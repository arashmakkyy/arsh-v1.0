import type {
  KnowledgeChunk,
  KnowledgeSource,
  RetrievedChunk,
  SourceKind,
} from "./types";

export const SAMPLE_SOURCES: KnowledgeSource[] = [
  {
    id: "refund-policy",
    name: "Refund and cancellation policy.pdf",
    kind: "pdf",
    pages: 12,
    chunks: 45,
    tokens: 19800,
    status: "indexed",
    note: "Uploaded Oct 14",
  },
  {
    id: "soc2",
    name: "SOC 2 Type II report summary.pdf",
    kind: "pdf",
    pages: 38,
    chunks: 159,
    tokens: 71200,
    status: "indexed",
    note: "Uploaded Oct 9",
  },
  {
    id: "onboarding",
    name: "Employee onboarding guide",
    kind: "notion",
    pages: 24,
    chunks: 82,
    tokens: 36500,
    status: "indexed",
    note: "Synced 2h ago",
  },
  {
    id: "security-qa",
    name: "Security questionnaire answers",
    kind: "drive",
    pages: 18,
    chunks: 68,
    tokens: 31400,
    status: "failed",
    failedStep: "embed",
    progress: 41 / 68,
    error: "Embedding timed out after 41 of 68 chunks",
  },
  {
    id: "help-center",
    name: "help.copperline.dev",
    kind: "web",
    pages: 86,
    chunks: 296,
    tokens: 132000,
    status: "embed",
    progress: 0,
  },
];

interface SampleChunk extends KnowledgeChunk {
  similarity: number;
  relevance: number;
  topic: string;
}

const C = (
  id: string,
  sourceId: string,
  index: number,
  location: string,
  topic: string,
  similarity: number,
  relevance: number,
  text: string,
  overview = false,
): SampleChunk => ({ id, sourceId, index, location, topic, similarity, relevance, text, overview });

export const SAMPLE_CHUNKS: SampleChunk[] = [
  C("rp-0", "refund-policy", 0, "p. 1", "refund", 0.9, 0.08,
    "Contents. 1 Scope. 2 Annual plans and refunds after 30 days. 3 Monthly plans. 4 Usage credits. 5 How to request a refund. 6 Chargebacks and disputes. Refund and cancellation policy, effective October 1, 2026.", true),
  C("hc-cancel", "help-center", 12, "/docs/billing/cancel", "refund", 0.87, 0.47,
    "Cancel your subscription. Workspace owners can cancel from Settings, Billing. Your plan stays active until the end of the billing period. For refunds after 30 days, see the refund policy."),
  C("rp-annual", "refund-policy", 8, "p. 3", "refund", 0.84, 0.96,
    "Annual plans. Annual plans can be refunded in full within 30 days of the original purchase date. After 30 days, we refund the unused months on a prorated basis when you cancel, minus any discount applied at checkout."),
  C("rp-request", "refund-policy", 11, "p. 4", "refund", 0.77, 0.61,
    "Requesting a refund. Workspace owners can request a refund from Settings, Billing, Request refund, or by emailing billing@copperline.dev with the invoice number. Approved refunds reach the original payment method within 5 to 10 business days."),
  C("rp-monthly", "refund-policy", 9, "p. 3", "refund", 0.74, 0.22,
    "Monthly plans. Monthly plans are not refunded for partial months. When you cancel, your workspace stays active until the end of the current billing period and you will not be charged again."),
  C("rp-credits", "refund-policy", 14, "p. 5", "refund", 0.68, 0.18,
    "Usage credits. Prepaid usage credits expire twelve months after purchase and are not refundable once they have been applied to an invoice."),
  C("hc-billing", "help-center", 9, "/docs/billing", "refund", 0.63, 0.12,
    "Billing overview. Invoices, payment methods, taxes and plan changes for workspace owners, including how prorated charges appear on the next invoice."),
  C("rp-chargeback", "refund-policy", 17, "p. 6", "refund", 0.58, 0.05,
    "Chargebacks and disputes. If a payment is disputed with your bank we may suspend the workspace until the dispute is resolved or the balance is settled."),
  C("soc-encrypt", "soc2", 21, "p. 9", "encryption", 0.91, 0.94,
    "Encryption at rest. Customer data is encrypted at rest with AES-256. Keys are managed in a dedicated KMS, rotated every twelve months, and access is logged."),
  C("soc-transit", "soc2", 22, "p. 9", "encryption", 0.86, 0.71,
    "Encryption in transit. All traffic between clients and our services uses TLS 1.3. Internal service traffic is encrypted with mutual TLS and short-lived certificates."),
  C("hc-security", "help-center", 31, "/docs/security", "encryption", 0.81, 0.55,
    "Security overview. How we encrypt customer data at rest and in transit, where backups live, and how long deleted workspaces are retained."),
  C("soc-backup", "soc2", 40, "p. 14", "encryption", 0.74, 0.3,
    "Backups. Encrypted backups are taken every six hours and retained for thirty-five days. Restore tests run quarterly against an isolated environment."),
  C("soc-access", "soc2", 12, "p. 6", "encryption", 0.69, 0.21,
    "Access control. Production access requires hardware-backed MFA, is granted just in time, and expires after eight hours."),
  C("soc-audit", "soc2", 4, "p. 2", "encryption", 0.62, 0.14,
    "Audit scope. This summary covers the security, availability and confidentiality criteria for the period ending June 30, 2026."),
  C("soc-vendor", "soc2", 55, "p. 18", "encryption", 0.57, 0.09,
    "Subprocessors. A current list of subprocessors, their regions and the data categories they process is published in the trust center."),
  C("hc-sso", "help-center", 44, "/docs/sso", "encryption", 0.52, 0.06,
    "Single sign-on. SAML and OIDC are available on annual plans. Enforce SSO to require your identity provider for every member."),
  C("ob-laptop", "onboarding", 9, "Equipment", "laptop", 0.92, 0.95,
    "Laptops. Your manager approves a new laptop in the equipment request. IT ships the standard 14-inch model within three business days of approval."),
  C("ob-first-week", "onboarding", 3, "First week", "laptop", 0.85, 0.66,
    "First week. Meet your onboarding buddy, set up your laptop and accounts, and book time with your manager to agree your first project."),
  C("ob-equipment", "onboarding", 10, "Equipment", "laptop", 0.79, 0.52,
    "Equipment requests. Monitors, keyboards and headsets are ordered through IT. Requests over the standard budget need finance approval as well."),
  C("ob-accounts", "onboarding", 5, "Accounts", "laptop", 0.71, 0.28,
    "Accounts. Your email, chat and code hosting accounts are created before your start date and activated when you sign in on day one."),
  C("ob-buddy", "onboarding", 6, "First week", "laptop", 0.65, 0.19,
    "Onboarding buddy. Your buddy is your first stop for questions about tools, rituals and who owns what during your first month."),
  C("ob-benefits", "onboarding", 18, "Benefits", "laptop", 0.58, 0.11,
    "Benefits. Health cover starts on your first day. Pension contributions and the learning budget are explained in the benefits handbook."),
  C("ob-remote", "onboarding", 24, "Remote work", "laptop", 0.53, 0.07,
    "Remote work. Core hours are 10:00 to 15:00 in your team timezone. Async updates replace most status meetings."),
  C("ob-values", "onboarding", 1, "Welcome", "laptop", 0.48, 0.04,
    "Welcome. This guide covers your first month: equipment, accounts, rituals, benefits and the people who can help.", true),
  C("hc-apikey", "help-center", 58, "/docs/api/keys", "api-key", 0.93, 0.96,
    "Rotate an API key. Create a new key in Settings, Developers, deploy it everywhere the old key is used, then revoke the old key. Keys never expire on their own."),
  C("hc-api-auth", "help-center", 57, "/docs/api/auth", "api-key", 0.86, 0.68,
    "API authentication. Send your API key as a bearer token. Keys are scoped to a workspace and inherit the role of the member who created them."),
  C("hc-webhooks", "help-center", 63, "/docs/webhooks", "api-key", 0.78, 0.44,
    "Webhooks. Signing secrets can be rotated from the webhook settings page. The previous secret stays valid for twenty-four hours."),
  C("soc-keys", "soc2", 30, "p. 11", "api-key", 0.72, 0.31,
    "Key management. Encryption keys and signing secrets are stored in an HSM-backed vault with dual control for export operations."),
  C("hc-rate", "help-center", 66, "/docs/api/rate-limits", "api-key", 0.66, 0.2,
    "Rate limits. API keys are limited to 600 requests per minute per workspace. Responses include the remaining budget in headers."),
  C("hc-sdks", "help-center", 70, "/docs/api/sdks", "api-key", 0.59, 0.12,
    "SDKs. Official clients for TypeScript, Python and Go read the API key from the COPPERLINE_API_KEY environment variable."),
  C("ob-accounts-2", "onboarding", 14, "Accounts", "api-key", 0.54, 0.08,
    "Developer access. Engineering accounts include code hosting, CI and the staging environment. Production access is requested separately."),
  C("hc-status", "help-center", 80, "/docs/status", "api-key", 0.49, 0.05,
    "Status and incidents. Subscribe to incident updates by email or webhook from the status page."),
];

export const SAMPLE_SUGGESTIONS: { question: string; sourceId: string; topic: string }[] = [
  { question: "Can I get a refund after 30 days?", sourceId: "refund-policy", topic: "refund" },
  { question: "Is customer data encrypted at rest?", sourceId: "soc2", topic: "encryption" },
  { question: "Who approves a new laptop?", sourceId: "onboarding", topic: "laptop" },
  { question: "How do I rotate an API key?", sourceId: "help-center", topic: "api-key" },
];

const STOP = new Set(["can", "i", "get", "a", "the", "is", "who", "how", "do", "after", "at", "in", "of", "to", "an", "my", "me", "what", "when", "where", "which", "for", "and", "or", "it", "this", "that", "with", "from", "are", "was", "were", "be", "on", "by"]);

export function queryTerms(query: string): string[] {
  return [...new Set(query.toLowerCase().replace(/[^a-z0-9\s-]/g, " ").split(/\s+/).filter((w) => w.length > 1 && !STOP.has(w)))];
}

/** Built-in simulation retriever over the sample corpus. */
export function retrieveSample(
  query: string,
  indexedIds: Set<string>,
  extra: KnowledgeChunk[] = [],
): RetrievedChunk[] {
  const terms = queryTerms(query);
  const topic = SAMPLE_SUGGESTIONS.find((s) => s.question === query.trim())?.topic;
  const pool = SAMPLE_CHUNKS.filter(
    (c) => indexedIds.has(c.sourceId) && (!topic || c.topic === topic),
  );
  const scored = pool.map((c) => {
    if (topic) return { c, sim: c.topic === topic ? c.similarity : c.similarity * 0.4 };
    const text = c.text.toLowerCase();
    const hits = terms.filter((t) => text.includes(t.slice(0, Math.max(4, t.length - 2)))).length;
    const sim = terms.length ? Math.min(0.95, 0.32 + (hits / terms.length) * 0.6) : 0;
    return { c, sim: hits ? sim : 0 };
  }).filter((s) => s.sim > 0.3).sort((a, b) => b.sim - a.sim).slice(0, 20);
  const byId = new Map(pool.map((c) => [c.id, c]));
  return scored.map(({ c, sim }) => {
    const sib = pool.filter((s) => s.sourceId === c.sourceId).sort((a, b) => a.index - b.index);
    const i = sib.findIndex((s) => s.id === c.id);
    return {
      id: c.id, sourceId: c.sourceId, text: c.text, location: c.location,
      similarity: sim, relevance: c.relevance,
      before: c.overview ? undefined : sib[i - 1]?.text,
      after: c.overview ? undefined : sib[i + 1]?.text,
    };
  }).concat(extra.length ? [] : []).filter((r) => byId.has(r.id) || true);
}

export const ADD_TEMPLATES: Record<Exclude<SourceKind, "file">, Omit<KnowledgeSource, "id" | "status" | "progress">> = {
  pdf: { name: "Pricing and packaging overview.pdf", kind: "pdf", pages: 9, chunks: 34, tokens: 15200, note: "Uploaded just now" },
  notion: { name: "Product roadmap notes", kind: "notion", pages: 16, chunks: 57, tokens: 24800, note: "Synced just now" },
  drive: { name: "Customer interview synthesis", kind: "drive", pages: 22, chunks: 74, tokens: 33900, note: "Synced just now" },
  web: { name: "docs.copperline.dev", kind: "web", pages: 64, chunks: 211, tokens: 96400 },
};

export function formatTokens(n: number): string {
  if (n >= 100000) return `${Math.round(n / 1000)}K`;
  if (n >= 1000) return `${(n / 1000).toFixed(1).replace(/\.0$/, "")}K`;
  return `${n}`;
}
