import { useMemo } from "react";
import { motion, useReducedMotion } from "motion/react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";

const KEYWORDS = new Set([
  "select", "from", "where", "join", "left", "right", "inner", "outer", "on", "group", "by",
  "order", "limit", "as", "and", "or", "not", "null", "is", "in", "case", "when", "then",
  "else", "end", "distinct", "having", "union", "all", "between", "like", "date", "interval",
]);

export interface SqlToken { text: string; kind: "keyword" | "fn" | "string" | "number" | "comment" | "punct" | "ident" | "space" }

const TOKEN_RE = /(--[^\n]*)|('(?:[^']|'')*')|(\b\d+(?:\.\d+)?\b)|([A-Za-z_][A-Za-z0-9_]*)|(\s+)|(.)/g;

export function tokenizeSql(sql: string): SqlToken[] {
  const out: SqlToken[] = [];
  for (const m of sql.matchAll(TOKEN_RE)) {
    const [text, comment, str, num, word, space] = m;
    if (comment) out.push({ text, kind: "comment" });
    else if (str) out.push({ text, kind: "string" });
    else if (num) out.push({ text, kind: "number" });
    else if (space) out.push({ text, kind: "space" });
    else if (word) {
      const lower = word.toLowerCase();
      const rest = sql.slice((m.index ?? 0) + text.length);
      out.push({ text, kind: KEYWORDS.has(lower) ? "keyword" : /^\s*\(/.test(rest) ? "fn" : "ident" });
    } else out.push({ text, kind: "punct" });
  }
  return out;
}

const KIND_CLASS: Record<SqlToken["kind"], string> = {
  keyword: "text-tone-violet",
  fn: "text-tone-sky",
  string: "text-tone-teal",
  number: "text-tone-amber",
  comment: "text-muted",
  punct: "text-secondary",
  ident: "text-foreground",
  space: "",
};

/** Words for paced streaming: non-space tokens count, spaces ride along. */
export function countWords(tokens: SqlToken[]): number {
  return tokens.filter((t) => t.kind !== "space").length;
}

export function SqlPanel({ sql, visibleWords, id }: { sql: string; visibleWords: number; id: string }) {
  const reduced = useReducedMotion();
  const tokens = useMemo(() => tokenizeSql(sql), [sql]);
  const lines = sql.split("\n").length;
  let seen = 0;
  return (
    <div className="px-3 pb-3">
      <div className="flex overflow-hidden rounded-[14px] border border-border-subtle bg-surface-muted/60">
        <div aria-hidden="true" className="flex-none select-none py-2.5 ps-3.5 pe-1 text-end font-mono text-xs leading-5 text-muted">
          {Array.from({ length: lines }, (_, i) => (
            <span key={i} className="block min-w-[14px] tabular-nums">{i + 1}</span>
          ))}
        </div>
        <pre
          id={id}
          tabIndex={0}
          className="min-w-0 flex-1 overflow-x-auto py-2.5 pe-4 ps-2 font-mono text-xs leading-5 outline-none focus-visible:outline-2 focus-visible:outline-accent"
        >
          <code dir="ltr" className="block text-start">
            {tokens.map((t, i) => {
              const isWord = t.kind !== "space";
              if (isWord) seen += 1;
              const shown = seen <= visibleWords;
              return (
                <motion.span
                  key={i}
                  aria-hidden={shown ? undefined : true}
                  className={`${KIND_CLASS[t.kind]} ${shown ? "" : "invisible"}`}
                  initial={false}
                  animate={{ opacity: shown ? 1 : 0 }}
                  transition={pickTransition(reduced, { duration: 0.14, ease: motionTokens.ease.standard })}
                >
                  {t.text}
                </motion.span>
              );
            })}
          </code>
        </pre>
      </div>
    </div>
  );
}
