import type { AiSearchGroup, AiSearchResult } from "./types";

export type Option =
  | { kind: "ask"; id: string }
  | { kind: "recent"; id: string; text: string }
  | { kind: "suggestion"; id: string; text: string }
  | { kind: "result"; id: string; result: AiSearchResult };

export interface GroupedResults {
  group: AiSearchGroup;
  results: AiSearchResult[];
}

export function groupResults(
  results: AiSearchResult[],
  groups: AiSearchGroup[],
  otherLabel: string,
): GroupedResults[] {
  const known = new Set(groups.map((g) => g.id));
  const buckets = new Map<string, AiSearchResult[]>();
  for (const result of results) {
    const key = known.has(result.group) ? result.group : "__other";
    buckets.set(key, [...(buckets.get(key) ?? []), result]);
  }
  const out: GroupedResults[] = [];
  for (const group of groups) {
    const list = buckets.get(group.id);
    if (list?.length) out.push({ group, results: list });
  }
  const other = buckets.get("__other");
  if (other?.length) out.push({ group: { id: "__other", label: otherLabel }, results: other });
  return out;
}

export function buildOptions(args: {
  query: string;
  recent: string[];
  suggestions: string[];
  flatResults: AiSearchResult[];
  answerOpen: boolean;
}): Option[] {
  const { query, recent, suggestions, flatResults, answerOpen } = args;
  if (!query.trim()) {
    return [
      ...recent.map((text, i) => ({ kind: "recent" as const, id: `recent-${i}`, text })),
      ...suggestions.map((text, i) => ({ kind: "suggestion" as const, id: `suggestion-${i}`, text })),
    ];
  }
  const resultOptions = flatResults.map((result) => ({ kind: "result" as const, id: result.id, result }));
  return answerOpen ? resultOptions : [{ kind: "ask" as const, id: "ask" }, ...resultOptions];
}
