import type { PageBlock } from "./types";

export interface DiffToken {
  kind: "same" | "ins" | "del";
  text: string;
}

export function wordCount(text: string): number {
  return text.trim() ? text.trim().split(/\s+/).length : 0;
}

/** Word-level LCS diff; whitespace rides with the following word. */
export function wordDiff(before: string, after: string): DiffToken[] {
  const a = before.split(/(\s+)/).filter(Boolean);
  const b = after.split(/(\s+)/).filter(Boolean);
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () =>
    new Array<number>(n + 1).fill(0),
  );
  for (let i = m - 1; i >= 0; i--)
    for (let j = n - 1; j >= 0; j--)
      dp[i]![j] =
        a[i] === b[j]
          ? dp[i + 1]![j + 1]! + 1
          : Math.max(dp[i + 1]![j]!, dp[i]![j + 1]!);
  const out: DiffToken[] = [];
  const push = (kind: DiffToken["kind"], text: string) => {
    const last = out[out.length - 1];
    if (last && last.kind === kind) last.text += text;
    else out.push({ kind, text });
  };
  let i = 0;
  let j = 0;
  while (i < m && j < n) {
    if (a[i] === b[j]) {
      push("same", a[i]!);
      i++;
      j++;
    } else if (dp[i + 1]![j]! >= dp[i]![j + 1]!) {
      push("del", a[i]!);
      i++;
    } else {
      push("ins", b[j]!);
      j++;
    }
  }
  while (i < m) push("del", a[i++]!);
  while (j < n) push("ins", b[j++]!);
  return cleanup(out);
}

/**
 * Semantic cleanup: a short unchanged run stranded between edits reads
 * better as part of the edit, so fold it into a del+ins pair.
 */
function cleanup(tokens: DiffToken[]): DiffToken[] {
  let changed = true;
  let result = tokens;
  while (changed) {
    changed = false;
    const next: DiffToken[] = [];
    for (let k = 0; k < result.length; k++) {
      const token = result[k]!;
      const prev = result[k - 1];
      const following = result[k + 1];
      const stranded =
        token.kind === "same" &&
        prev &&
        following &&
        prev.kind !== "same" &&
        following.kind !== "same" &&
        token.text.trim().length <= 3 &&
        prev.text.length + following.text.length > token.text.length * 2;
      if (stranded) {
        next.push({ kind: "del", text: token.text });
        next.push({ kind: "ins", text: token.text });
        changed = true;
      } else {
        next.push(token);
      }
    }
    // Merge adjacent tokens of the same kind.
    result = [];
    for (const token of next) {
      const last = result[result.length - 1];
      if (last && last.kind === token.kind) last.text += token.text;
      else result.push({ ...token });
    }
  }
  // Present each contiguous edit region as deletions, then insertions.
  const ordered: DiffToken[] = [];
  let region: DiffToken[] = [];
  const flush = () => {
    for (const kind of ["del", "ins"] as const) {
      const text = region
        .filter((t) => t.kind === kind)
        .map((t) => t.text)
        .join("");
      if (text) ordered.push({ kind, text });
    }
    region = [];
  };
  for (const token of result) {
    if (token.kind === "same") {
      flush();
      ordered.push(token);
    } else {
      region.push(token);
    }
  }
  flush();
  return ordered;
}

export function blockText(block: PageBlock): string {
  return block.kind === "table"
    ? block.rows.map((r) => r.join(" ")).join(" ")
    : block.text;
}

export function blockLabel(block: PageBlock | undefined): string {
  if (!block) return "Page";
  if (block.label) return block.label;
  return block.kind === "table"
    ? "Table"
    : block.kind === "heading"
      ? "Heading"
      : "Paragraph";
}

/** Column names present in `after` but not in `before` (table blocks). */
export function addedColumns(
  before: PageBlock,
  after: PageBlock,
): string[] {
  if (before.kind !== "table" || after.kind !== "table") return [];
  return after.columns.filter((c) => !before.columns.includes(c));
}
