import type { SearchKind, SearchResult } from "./data";

export type SearchSort = "relevance" | "newest" | "title";

export interface FacetState {
  types: Set<SearchKind>;
  teams: Set<string>;
  /** Month offsets from the range start, inclusive. */
  edited: [number, number];
}

export const KIND_LABELS: Record<SearchKind, string> = {
  doc: "Docs",
  person: "People",
  file: "Files",
};

export function termsOf(query: string): string[] {
  return query.toLowerCase().split(/\s+/).filter(Boolean);
}

function haystacks(r: SearchResult): { title: string; meta: string; body: string } {
  if (r.kind === "doc")
    return { title: r.title, meta: `${r.path} ${r.author.name}`, body: `${r.snippet} ${r.body.join(" ")}` };
  if (r.kind === "person")
    return { title: r.title, meta: `${r.role} ${r.email} ${r.location}`, body: `${r.snippet} ${r.owns.join(" ")}` };
  return { title: r.title, meta: `${r.ext} ${r.owner.name}`, body: r.snippet };
}

/** Relevance score, or -1 when the query does not match every term. */
export function scoreOf(r: SearchResult, terms: string[]): number {
  if (terms.length === 0) return 0;
  const h = haystacks(r);
  const title = h.title.toLowerCase();
  const meta = h.meta.toLowerCase();
  const body = h.body.toLowerCase();
  let score = 0;
  for (const term of terms) {
    if (title.includes(term)) score += 4;
    else if (meta.includes(term)) score += 2;
    else if (body.includes(term)) score += 1;
    else return -1;
  }
  return score;
}

export function matchCount(r: SearchResult, terms: string[]): number {
  const text =
    r.kind === "doc"
      ? `${r.title} ${r.body.join(" ")}`
      : r.kind === "person"
        ? `${r.title} ${r.snippet} ${r.owns.join(" ")}`
        : `${r.title} ${r.snippet}`;
  const all = text.toLowerCase();
  let n = 0;
  for (const term of terms) {
    let i = all.indexOf(term);
    while (i !== -1) {
      n += 1;
      i = all.indexOf(term, i + term.length);
    }
  }
  return n;
}

export function updatedOf(r: SearchResult): string | null {
  return r.kind === "person" ? null : r.updated;
}

/** Edited-range domain: 13 months ending with today's month. */
export function monthDomain(today: string): { start: Date; count: number } {
  const [y, m] = today.split("-").map(Number);
  const start = new Date(Date.UTC(y ?? 2026, (m ?? 9) - 1 - 12, 1));
  return { start, count: 13 };
}

export function monthIndex(iso: string, start: Date): number {
  const [y, m] = iso.split("-").map(Number);
  return ((y ?? 0) - start.getUTCFullYear()) * 12 + ((m ?? 1) - 1 - start.getUTCMonth());
}

export function monthLabel(start: Date, index: number): string {
  const d = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + index, 1));
  const mon = d.toLocaleString("en-US", { month: "short", timeZone: "UTC" });
  return `${mon} ${d.getUTCFullYear()}`;
}

function inEditedRange(r: SearchResult, facets: FacetState, start: Date): boolean {
  const updated = updatedOf(r);
  if (!updated) return true;
  const idx = monthIndex(updated, start);
  return idx >= facets.edited[0] && idx <= facets.edited[1];
}

export interface Filtered {
  results: SearchResult[];
  typeCounts: Record<SearchKind, number>;
  teamCounts: Map<string, number>;
}

export function filterResults(
  all: SearchResult[],
  query: string,
  facets: FacetState,
  sort: SearchSort,
  today: string,
): Filtered {
  const terms = termsOf(query);
  const { start } = monthDomain(today);
  const matched = all
    .map((r) => ({ r, score: scoreOf(r, terms) }))
    .filter((x) => x.score >= 0 && inEditedRange(x.r, facets, start));

  const typeCounts: Record<SearchKind, number> = { doc: 0, person: 0, file: 0 };
  const teamCounts = new Map<string, number>();
  for (const { r } of matched) {
    // Disjunctive counts: each group ignores its own selection.
    if (facets.teams.size === 0 || facets.teams.has(r.team)) typeCounts[r.kind] += 1;
    if (facets.types.size === 0 || facets.types.has(r.kind))
      teamCounts.set(r.team, (teamCounts.get(r.team) ?? 0) + 1);
  }

  const visible = matched.filter(
    ({ r }) =>
      (facets.types.size === 0 || facets.types.has(r.kind)) &&
      (facets.teams.size === 0 || facets.teams.has(r.team)),
  );
  const byDate = (a: SearchResult, b: SearchResult) =>
    (updatedOf(b) ?? "").localeCompare(updatedOf(a) ?? "");
  visible.sort((a, b) => {
    if (sort === "newest") return byDate(a.r, b.r) || a.r.title.localeCompare(b.r.title);
    if (sort === "title") return a.r.title.localeCompare(b.r.title);
    // Stable: equal scores keep the index's own order.
    return b.score - a.score;
  });
  return { results: visible.map((x) => x.r), typeCounts, teamCounts };
}

const DAY = 86_400_000;

export function relativeDay(iso: string, today: string): string {
  const days = Math.round((Date.parse(today) - Date.parse(iso)) / DAY);
  if (days <= 0) return "today";
  if (days === 1) return "yesterday";
  if (days < 7) return `${days} days ago`;
  if (days < 14) return "last week";
  if (days <= 35) return `${Math.round(days / 7)} weeks ago`;
  const d = new Date(`${iso}T00:00:00Z`);
  const mon = d.toLocaleString("en-US", { month: "short", timeZone: "UTC" });
  return `on ${mon} ${d.getUTCDate()}`;
}

export function longDay(iso: string): string {
  const d = new Date(`${iso}T00:00:00Z`);
  const mon = d.toLocaleString("en-US", { month: "short", timeZone: "UTC" });
  return `${mon} ${d.getUTCDate()}, ${d.getUTCFullYear()}`;
}

/** Closest known word for a misspelled single-term query, if any. */
export function spellingFix(query: string, vocabulary: string[]): string | null {
  const q = query.trim().toLowerCase();
  if (!q || q.includes(" ") || vocabulary.includes(q)) return null;
  let best: string | null = null;
  let bestDist = 3;
  for (const word of vocabulary) {
    const dist = levenshtein(q, word);
    if (dist < bestDist) {
      bestDist = dist;
      best = word;
    }
  }
  return bestDist <= 2 ? best : null;
}

function levenshtein(a: string, b: string): number {
  const row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i += 1) {
    let prev = row[0] ?? 0;
    row[0] = i;
    for (let j = 1; j <= b.length; j += 1) {
      const cur = row[j] ?? 0;
      row[j] = Math.min(cur + 1, (row[j - 1] ?? 0) + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = cur;
    }
  }
  return row[b.length] ?? 0;
}
