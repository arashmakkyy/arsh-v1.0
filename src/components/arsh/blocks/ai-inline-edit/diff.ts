export interface DiffToken {
  kind: "same" | "del" | "ins";
  text: string;
}

export interface Hunk {
  id: number;
  /** Token indexes in the diff array covered by this change. */
  from: number;
  to: number;
  removed: string;
  inserted: string;
}

function tokenize(text: string): string[] {
  return text.split(/(\s+)/).filter((part) => part.length > 0);
}

const isSpace = (token: string) => /^\s+$/.test(token);

/** Word-level LCS diff; whitespace rides with the following word. */
export function diffWords(original: string, replacement: string): DiffToken[] {
  const a = tokenize(original);
  const b = tokenize(replacement);
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => new Array<number>(n + 1).fill(0));
  for (let i = m - 1; i >= 0; i--) {
    for (let j = n - 1; j >= 0; j--) {
      dp[i]![j] =
        a[i] === b[j] ? dp[i + 1]![j + 1]! + 1 : Math.max(dp[i + 1]![j]!, dp[i]![j + 1]!);
    }
  }
  const out: DiffToken[] = [];
  let i = 0;
  let j = 0;
  while (i < m && j < n) {
    if (a[i] === b[j]) {
      out.push({ kind: "same", text: a[i]! });
      i++;
      j++;
    } else if (dp[i + 1]![j]! >= dp[i]![j + 1]!) {
      out.push({ kind: "del", text: a[i]! });
      i++;
    } else {
      out.push({ kind: "ins", text: b[j]! });
      j++;
    }
  }
  while (i < m) out.push({ kind: "del", text: a[i++]! });
  while (j < n) out.push({ kind: "ins", text: b[j++]! });
  return out;
}

/** Group adjacent del/ins runs (allowing shared whitespace) into hunks. */
export function hunksOf(tokens: DiffToken[]): Hunk[] {
  const hunks: Hunk[] = [];
  let start = -1;
  const flush = (end: number) => {
    if (start < 0) return;
    const slice = tokens.slice(start, end);
    hunks.push({
      id: hunks.length,
      from: start,
      to: end,
      removed: slice.filter((t) => t.kind === "del").map((t) => t.text).join("").trim(),
      inserted: slice.filter((t) => t.kind === "ins").map((t) => t.text).join("").trim(),
    });
    start = -1;
  };
  tokens.forEach((token, index) => {
    if (token.kind === "same" && !isSpace(token.text)) flush(index);
    else if (token.kind !== "same" && start < 0) start = index;
  });
  flush(tokens.length);
  return hunks.filter((hunk) => hunk.removed !== hunk.inserted);
}

/** Rebuild the selection text given per-hunk decisions. */
export function applyDecisions(
  tokens: DiffToken[],
  hunks: Hunk[],
  decisions: Map<number, "accepted" | "rejected">,
): string {
  const owner = new Map<number, Hunk>();
  hunks.forEach((hunk) => {
    for (let i = hunk.from; i < hunk.to; i++) owner.set(i, hunk);
  });
  let out = "";
  tokens.forEach((token, index) => {
    const hunk = owner.get(index);
    if (!hunk) {
      if (token.kind !== "ins") out += token.text;
      return;
    }
    const decision = decisions.get(hunk.id) ?? "accepted";
    if (token.kind === "same") out += token.text;
    else if (token.kind === "ins" && decision === "accepted") out += token.text;
    else if (token.kind === "del" && decision === "rejected") out += token.text;
  });
  return out.replace(/\s{2,}/g, " ").replace(/\s+([.!?,;:])/g, "$1").trim();
}
