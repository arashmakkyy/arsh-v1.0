import type { CodeToken, MoveItem, TokenKind } from "./types";

const KEYWORDS = new Set([
  "await", "async", "break", "case", "catch", "class", "const", "continue",
  "default", "delete", "do", "else", "export", "extends", "finally", "for",
  "from", "function", "if", "import", "in", "instanceof", "let", "new",
  "of", "return", "switch", "throw", "try", "typeof", "var", "void",
  "while", "yield", "true", "false", "null", "undefined", "this",
]);

const TOKEN_RE =
  /(\/\/.*$|\/\*[\s\S]*?\*\/)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`)|\b(\d[\d_]*(?:\.\d+)?)\b|([A-Za-z_$][\w$]*)|(\s+)|(.)/gm;

export function normalizeCode(code: string): string {
  return code.replace(/\t/g, "  ").replace(/\n+$/, "");
}

export function tokenize(code: string): { tokens: CodeToken[]; lines: number; maxCol: number } {
  const text = normalizeCode(code);
  const lines = text.split("\n");
  const tokens: CodeToken[] = [];
  let maxCol = 0;
  lines.forEach((lineText, line) => {
    maxCol = Math.max(maxCol, lineText.length);
    let prev = "";
    for (const match of lineText.matchAll(TOKEN_RE)) {
      const [full, comment, str, num, word, space] = match;
      const col = match.index ?? 0;
      if (space) continue;
      let kind: TokenKind = "punctuation";
      if (comment) kind = "comment";
      else if (str) kind = "string";
      else if (num) kind = "number";
      else if (word) {
        const rest = lineText.slice(col + full.length);
        if (KEYWORDS.has(word)) kind = "keyword";
        else if (prev === "<" || prev === "/") kind = "tag";
        // Attribute names take the property color only inline with their tag;
        // on their own line they render as plain code text (reference parity).
        else if (
          /^\s*=/.test(rest) &&
          !rest.startsWith("==") &&
          /<[^>]*$/.test(lineText.slice(0, col))
        )
          kind = "property";
        else if (rest.startsWith("(") || prev === "function" || prev === "class" || prev === "new")
          kind = "function";
        else kind = "plain";
      }
      tokens.push({ text: full, line, col, kind });
      prev = full;
    }
  });
  return { tokens, lines: lines.length, maxCol };
}

/** Longest-common-subsequence pairing on token text. */
function lcsPairs(a: CodeToken[], b: CodeToken[]): Map<number, number> {
  const n = a.length;
  const m = b.length;
  const dp: number[][] = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--)
    for (let j = m - 1; j >= 0; j--)
      dp[i]![j] = a[i]!.text === b[j]!.text ? dp[i + 1]![j + 1]! + 1 : Math.max(dp[i + 1]![j]!, dp[i]![j + 1]!);
  const pairs = new Map<number, number>();
  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    if (a[i]!.text === b[j]!.text) pairs.set(i, j), i++, j++;
    else if (dp[i + 1]![j]! >= dp[i]![j + 1]!) i++;
    else j++;
  }
  return pairs;
}

export function pairTokens(from: CodeToken[], to: CodeToken[]): MoveItem[] {
  const pairs = lcsPairs(from, to);
  const usedTo = new Set(pairs.values());
  // Leftover identical words pair by nearest distance so moved lines glide.
  from.forEach((tok, i) => {
    if (pairs.has(i)) return;
    let best = -1;
    let bestDist = Infinity;
    to.forEach((cand, j) => {
      if (usedTo.has(j) || cand.text !== tok.text) return;
      const dist = Math.abs(cand.line - tok.line) * 40 + Math.abs(cand.col - tok.col);
      if (dist < bestDist) bestDist = dist, best = j;
    });
    if (best >= 0) pairs.set(i, best), usedTo.add(best);
  });
  const items: MoveItem[] = [];
  from.forEach((tok, i) => {
    const j = pairs.get(i);
    items.push({
      text: tok.text,
      kind: j === undefined ? tok.kind : to[j]!.kind,
      from: { line: tok.line, col: tok.col },
      to: j === undefined ? null : { line: to[j]!.line, col: to[j]!.col },
      typeAt: -1,
    });
  });
  let typeCursor = 0;
  to.forEach((tok, j) => {
    if (usedTo.has(j)) return;
    items.push({
      text: tok.text,
      kind: tok.kind,
      from: null,
      to: { line: tok.line, col: tok.col },
      typeAt: typeCursor,
    });
    typeCursor += tok.text.length + 1;
  });
  return items;
}

/** Trimmed-line diff counts of `code` against the previous version. */
export function lineDiff(prevCode: string, code: string): { added: number; removed: number } {
  const a = normalizeCode(prevCode).split("\n").map((l) => l.trim());
  const b = normalizeCode(code).split("\n").map((l) => l.trim());
  const dp: number[][] = Array.from({ length: a.length + 1 }, () =>
    new Array(b.length + 1).fill(0),
  );
  for (let i = a.length - 1; i >= 0; i--)
    for (let j = b.length - 1; j >= 0; j--)
      dp[i]![j] = a[i] === b[j] ? dp[i + 1]![j + 1]! + 1 : Math.max(dp[i + 1]![j]!, dp[i]![j + 1]!);
  const common = dp[0]![0]!;
  return { added: b.length - common, removed: a.length - common };
}

/** Lines of `code` that contain tokens not present in `prevCode`. */
export function changedLines(prevCode: string, code: string): number[] {
  const items = pairTokens(tokenize(prevCode).tokens, tokenize(code).tokens);
  const set = new Set<number>();
  for (const item of items) if (!item.from && item.to) set.add(item.to.line);
  return [...set].sort((x, y) => x - y);
}
