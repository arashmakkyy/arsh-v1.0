import type { ColumnMapping, ImportTarget, ParsedFile } from "./types";

const normalize = (s: string) => s.trim().toLowerCase().replace(/[_-]+/g, " ");
const SYNONYM_SCORES = [95, 88, 76, 64, 56];

export function headerScore(header: string, target: ImportTarget): number {
  const h = normalize(header);
  if (h === normalize(target.label) || h === normalize(target.key)) return 99;
  if ((target.exact ?? []).some((e) => normalize(e) === h)) return 99;
  const idx = (target.synonyms ?? []).findIndex((s) => normalize(s) === h);
  return idx >= 0 ? (SYNONYM_SCORES[Math.min(idx, SYNONYM_SCORES.length - 1)] ?? 0) : 0;
}

/** Greedy assignment: strongest header/sniffer match wins each target once. */
export function matchColumns(file: ParsedFile, targets: ImportTarget[]): ColumnMapping[] {
  const candidates: Array<{ col: number; key: string; score: number }> = [];
  file.headers.forEach((header, col) => {
    const values = file.rows.map((r) => r[col] ?? "");
    for (const target of targets) {
      const score = Math.max(headerScore(header, target), target.sniff?.(values) ?? 0);
      if (score >= 50) candidates.push({ col, key: target.key, score });
    }
  });
  candidates.sort((a, b) => b.score - a.score);
  const mappings: ColumnMapping[] = file.headers.map(() => ({
    targetKey: null, confidence: 0, resolved: false,
  }));
  const usedTargets = new Set<string>();
  for (const c of candidates) {
    if (usedTargets.has(c.key) || mappings[c.col]?.targetKey) continue;
    usedTargets.add(c.key);
    mappings[c.col] = { targetKey: c.key, confidence: c.score, resolved: false };
  }
  return mappings;
}

export interface CellIssue {
  row: number;
  col: number;
  target: ImportTarget;
  message: string;
  fixable: boolean;
}

/** Validate every mapped cell; returns issues keyed by `${row}:${col}`. */
export function validateRows(
  rows: string[][],
  mappings: ColumnMapping[],
  targets: ImportTarget[],
): Map<string, CellIssue> {
  const byKey = new Map(targets.map((t) => [t.key, t]));
  const issues = new Map<string, CellIssue>();
  rows.forEach((row, r) => {
    mappings.forEach((mapping, c) => {
      if (!mapping.targetKey) return;
      const target = byKey.get(mapping.targetKey);
      if (!target?.validate) return;
      const value = row[c] ?? "";
      const message = target.validate(value);
      if (message) {
        issues.set(`${r}:${c}`, {
          row: r, col: c, target, message,
          fixable: target.fix?.(value) != null,
        });
      }
    });
  });
  return issues;
}

/** First two distinct non-empty values, for the mapping row examples. */
export function columnExamples(file: ParsedFile, col: number): string {
  const seen: string[] = [];
  for (const row of file.rows) {
    const value = (row[col] ?? "").trim();
    if (value && !seen.includes(value)) seen.push(value);
    if (seen.length === 2) break;
  }
  return seen.join(", ");
}
