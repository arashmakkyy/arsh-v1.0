import type { RowKind } from "./rows";
import type {
  CodeSuggestionDecision,
  CodeSuggestionHunk,
  CodeSuggestionStatus,
} from "./types";

export interface Row {
  key: string;
  kind: RowKind;
  number: number | null;
  text: string;
  settled: boolean;
  hunkId?: string;
}

export function buildRows(
  lines: string[],
  hunks: CodeSuggestionHunk[],
  decisions: Record<string, CodeSuggestionDecision>,
  status: CodeSuggestionStatus,
  streamed: number,
  totalInsert: number,
): Row[] {
  const rows: Row[] = [];
  let cursor = 0;
  let num = 1;
  let streamLeft = status === "ready" ? totalInsert : streamed;
  const pushContext = (to: number) => {
    for (; cursor < to; cursor++)
      rows.push({
        key: `c${cursor}`,
        kind: "context",
        number: num++,
        text: lines[cursor] ?? "",
        settled: false,
      });
  };
  for (const h of hunks) {
    pushContext(h.start);
    const decision = decisions[h.id];
    if (status !== "thinking") {
      for (let i = 0; i < (h.remove ?? 0); i++)
        rows.push({
          key: `${h.id}-r${i}`,
          kind: "removed",
          number: decision === "rejected" ? num++ : null,
          text: lines[h.start + i] ?? "",
          settled: decision === "rejected",
          hunkId: h.id,
        });
      for (let i = 0; i < (h.insert?.length ?? 0) && streamLeft > 0; i++, streamLeft--)
        rows.push({
          key: `${h.id}-a${i}`,
          kind: "added",
          number: decision === "rejected" ? null : num++,
          text: h.insert![i] ?? "",
          settled: decision === "accepted",
          hunkId: h.id,
        });
    }
    if (status === "ready" && !decision)
      rows.push({ key: `${h.id}-bar`, kind: "context", number: null, text: "", settled: false, hunkId: h.id });
    cursor = h.start + (h.remove ?? 0);
  }
  pushContext(lines.length);
  return rows;
}
