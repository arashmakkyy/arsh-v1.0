import type { CodeSuggestionHunk } from "./types";

export const SAMPLE_CODE = [
  'import type { Invoice } from "./types";',
  "",
  "export async function fetchInvoice(id: string): Promise<Invoice> {",
  "  const res = await fetch(`/api/invoices/${id}`);",
  "  if (!res.ok) throw new Error(`Invoice ${id} failed: ${res.status}`);",
  "  return res.json();",
  "}",
].join("\n");

export const SAMPLE_HUNKS: CodeSuggestionHunk[] = [
  {
    id: "retry-limits",
    start: 1,
    remove: 0,
    summary: "Add retry limits",
    insert: [
      'import { sleep } from "./sleep";',
      "",
      "const MAX_ATTEMPTS = 4;",
      "const BASE_DELAY_MS = 250;",
    ],
  },
  {
    id: "retry-backoff",
    start: 3,
    remove: 1,
    summary: "Retry 429 and 5xx with backoff",
    insert: [
      "  let res = await fetch(`/api/invoices/${id}`);",
      "  for (let attempt = 1; attempt < MAX_ATTEMPTS; attempt++) {",
      "    if (res.status !== 429 && res.status < 500) break;",
      "    await sleep(BASE_DELAY_MS * 2 ** (attempt - 1));",
      "    res = await fetch(`/api/invoices/${id}`);",
      "  }",
    ],
  },
  {
    id: "error-retries",
    start: 4,
    remove: 1,
    summary: "Mention retries in the error",
    insert: [
      "  if (!res.ok) {",
      "    throw new Error(`Invoice ${id} failed after retries: ${res.status}`);",
      "  }",
    ],
  },
];

/** Drop overlapping hunks after the first, keep source order. */
export function normalizeHunks(hunks: CodeSuggestionHunk[], lineCount: number) {
  const sorted = [...hunks].sort((a, b) => a.start - b.start);
  const out: CodeSuggestionHunk[] = [];
  let cursor = 0;
  for (const h of sorted) {
    const start = Math.max(0, Math.min(h.start, lineCount));
    if (start < cursor) continue;
    const remove = Math.max(0, Math.min(h.remove ?? 0, lineCount - start));
    out.push({ ...h, start, remove, insert: h.insert ?? [] });
    cursor = start + remove;
  }
  return out;
}

export function applyDecisions(
  code: string,
  hunks: CodeSuggestionHunk[],
  decisions: Record<string, "accepted" | "rejected">,
) {
  const lines = code.split("\n");
  const out: string[] = [];
  let cursor = 0;
  for (const h of hunks) {
    out.push(...lines.slice(cursor, h.start));
    if (decisions[h.id] === "accepted") out.push(...(h.insert ?? []));
    else out.push(...lines.slice(h.start, h.start + (h.remove ?? 0)));
    cursor = h.start + (h.remove ?? 0);
  }
  out.push(...lines.slice(cursor));
  return out.join("\n");
}
