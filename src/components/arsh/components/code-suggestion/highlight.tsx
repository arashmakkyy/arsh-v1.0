import { memo } from "react";

const KEYWORDS =
  /^(import|from|export|async|function|return|const|let|var|if|else|for|while|new|throw|await|type|interface|of|in|break|continue|typeof|instanceof)$/;
const TOKEN =
  /(\/\/.*$)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`)|\b(\d[\d_]*(?:\.\d+)?)\b|([A-Za-z_$][\w$]*)|(\s+)|(.)/g;

function colorFor(word: string, next: string, muted: boolean) {
  if (muted) return "var(--text-secondary)";
  if (KEYWORDS.test(word)) return "var(--tone-violet)";
  if (/^[A-Z][A-Z0-9_]+$/.test(word)) return "var(--series-1)";
  if (/^[A-Z]/.test(word)) return "var(--series-1)";
  if (next.startsWith("(")) return "var(--tone-sky)";
  return undefined;
}

/** Tiny memoized TS/JS tokenizer; unknown languages render as plain text. */
export const HighlightedLine = memo(function HighlightedLine({
  text,
  muted = false,
}: {
  text: string;
  muted?: boolean;
}) {
  if (!text) return <span>{"\u200b"}</span>;
  const parts: React.ReactNode[] = [];
  let match: RegExpExecArray | null;
  let key = 0;
  TOKEN.lastIndex = 0;
  while ((match = TOKEN.exec(text))) {
    const [full, comment, str, num, word] = match;
    const rest = text.slice(match.index + full.length);
    let color: string | undefined;
    if (comment) color = "var(--text-muted)";
    else if (str) color = muted ? "var(--text-secondary)" : "var(--tone-amber)";
    else if (num) color = muted ? "var(--text-secondary)" : "var(--tone-sky)";
    else if (word) color = colorFor(word, rest, muted);
    parts.push(
      color ? (
        <span key={key++} style={{ color }}>
          {full}
        </span>
      ) : (
        <span key={key++}>{full}</span>
      ),
    );
    if (full.length === 0) TOKEN.lastIndex++;
  }
  return <>{parts}</>;
});
