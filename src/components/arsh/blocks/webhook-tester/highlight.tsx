import type { ReactNode } from "react";

const TOKEN =
  /("(?:\\.|[^"\\])*")(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?|[{}[\],:]/g;

const KEY = "light-dark(var(--accent), oklch(from var(--accent) calc(l + 0.05) calc(c + 0.01) h))";
const STRING =
  "light-dark(oklch(from var(--tone-green) calc(l * 0.92) calc(c * 1.13) calc(h - 12)), oklch(from var(--tone-green) calc(l * 1.02) calc(c * 1.1) calc(h - 12)))";
const NUMBER =
  "light-dark(oklch(from var(--tone-amber) calc(l * 1.24) calc(c * 1.5) calc(h + 15)), oklch(from var(--tone-amber) calc(l * 0.76) calc(c * 1.75) calc(h + 5)))";
const LITERAL =
  "light-dark(oklch(from var(--tone-orchid) calc(l * 0.87) calc(c * 1.12) h), oklch(from var(--tone-orchid) calc(l * 0.65) calc(c * 1.31) h))";

/** Single regex pass JSON tint, shared by the editor overlay and response wells. */
export function highlightJson(text: string): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  let key = 0;
  for (const match of text.matchAll(TOKEN)) {
    const index = match.index ?? 0;
    if (index > last) out.push(text.slice(last, index));
    const [whole, string, colon, literal] = match;
    if (string !== undefined && colon !== undefined) {
      out.push(
        <span key={key++} style={{ color: KEY }}>
          {string}
        </span>,
        <span key={key++} className="text-muted">
          {colon}
        </span>,
      );
    } else if (string !== undefined) {
      out.push(
        <span key={key++} style={{ color: STRING }}>
          {string}
        </span>,
      );
    } else if (literal !== undefined) {
      out.push(
        <span key={key++} style={{ color: LITERAL }}>
          {whole}
        </span>,
      );
    } else if (/^-?\d/.test(whole)) {
      out.push(
        <span key={key++} style={{ color: NUMBER }}>
          {whole}
        </span>,
      );
    } else {
      out.push(
        <span key={key++} className="text-muted">
          {whole}
        </span>,
      );
    }
    last = index + whole.length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

export function isJson(text: string): boolean {
  try {
    JSON.parse(text);
    return true;
  } catch {
    return false;
  }
}
