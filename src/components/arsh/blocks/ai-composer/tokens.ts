import { sampleCommands, sampleMentions } from "./sample-data";
import type { ComposerToken } from "./types";

/** Find known command and mention tokens in the text (longest names first). */
export function findTokens(text: string): ComposerToken[] {
  const known: Array<{ kind: ComposerToken["kind"]; id: string; text: string }> = [
    ...sampleCommands.map(c => ({ kind: "command" as const, id: c.id, text: c.name })),
    ...sampleMentions.map(m => ({ kind: "mention" as const, id: m.id, text: `@${m.name}` })),
  ].sort((a, b) => b.text.length - a.text.length);
  const tokens: ComposerToken[] = [];
  let i = 0;
  while (i < text.length) {
    const atBoundary = i === 0 || /[\s(]/.test(text[i - 1] ?? "");
    const hit = atBoundary ? known.find(k => text.startsWith(k.text, i)) : undefined;
    if (hit) {
      const end = i + hit.text.length;
      const after = text[end];
      if (after === undefined || /[\s.,;:!?)]/.test(after)) {
        tokens.push({ kind: hit.kind, id: hit.id, text: hit.text, start: i, end });
        i = end;
        continue;
      }
    }
    i += 1;
  }
  return tokens;
}

export interface Segment {
  text: string;
  token?: ComposerToken;
}

export function segments(text: string, tokens: ComposerToken[]): Segment[] {
  const out: Segment[] = [];
  let pos = 0;
  for (const token of tokens) {
    if (token.start > pos) out.push({ text: text.slice(pos, token.start) });
    out.push({ text: token.text, token });
    pos = token.end;
  }
  if (pos < text.length) out.push({ text: text.slice(pos) });
  return out;
}

export interface Trigger {
  kind: "command" | "mention";
  /** Index of the / or @ character. */
  start: number;
  query: string;
}

/** Detect an open /command or @mention trigger ending at the caret. */
export function triggerAt(text: string, caret: number): Trigger | null {
  const before = text.slice(0, caret);
  const slash = /(?:^|\n)(\/[a-z]*)$/i.exec(before);
  if (slash) {
    const query = (slash[1] ?? "").slice(1);
    if (!sampleCommands.some(c => c.id === query.toLowerCase())) {
      return { kind: "command", start: caret - (slash[1] ?? "").length, query };
    }
    return null;
  }
  const at = /(?:^|[\s(])(@[\w .\-]*)$/.exec(before);
  if (at) {
    const query = (at[1] ?? "").slice(1);
    const exact = sampleMentions.some(m => m.name.toLowerCase() === query.toLowerCase());
    if (!exact && !query.includes("  ")) {
      return { kind: "mention", start: caret - (at[1] ?? "").length, query };
    }
  }
  return null;
}

/** Token touching the caret for atomic delete / hop-over behaviour. */
export function tokenAt(tokens: ComposerToken[], caret: number, dir: -1 | 1): ComposerToken | null {
  for (const token of tokens) {
    if (dir === -1 && caret === token.end) return token;
    if (dir === 1 && caret === token.start) return token;
    if (caret > token.start && caret < token.end) return token;
  }
  return null;
}
