import { useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Plus } from "lucide-react";
import type { DiffLine, Person, ReviewFile, ReviewThread } from "./types";
import { highlight } from "./syntax";
import { Composer, FoldedThread, ThreadBand, type ThreadActions } from "./thread";
import { cn } from "./cn";
import { motionTokens, pickTransition } from "./motion";

export interface Row { line: DiffLine; oldNo?: number; newNo?: number }

export function rowsOf(file: ReviewFile): Row[] {
  let oldNo = 0, newNo = 0;
  return file.lines.map(line => {
    if (line.type === "hunk") { oldNo = (line.oldStart ?? 1) - 1; newNo = (line.newStart ?? 1) - 1; return { line }; }
    if (line.type === "del") return { line, oldNo: ++oldNo };
    if (line.type === "add") return { line, newNo: ++newNo };
    return { line, oldNo: ++oldNo, newNo: ++newNo };
  });
}

export function DiffView({ file, rows, threads, viewer, openFolded, setOpenFolded, actions, onPostComment }: {
  file: ReviewFile; rows: Row[]; threads: ReviewThread[]; viewer: Person;
  openFolded: Set<string>; setOpenFolded: (fn: (s: Set<string>) => Set<string>) => void;
  actions: ThreadActions;
  onPostComment: (row: Row, body: string, suggestion?: string) => void;
}) {
  const [commentOn, setCommentOn] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [suggestOn, setSuggestOn] = useState(false);
  const [suggestText, setSuggestText] = useState("");
  const [focusLine, setFocusLine] = useState(0);
  const lineRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const reduced = useReducedMotion();
  const codeRows = rows.filter(r => r.line.type !== "hunk");
  const close = (ci: number) => { setCommentOn(null); lineRefs.current[ci]?.focus(); };

  return (
    <div className="border-t border-border-subtle pb-3 font-mono text-xs leading-[22px]">
      {rows.map(row => {
        const { line } = row;
        const ci = codeRows.indexOf(row);
        const sign = line.type === "add" ? "+" : line.type === "del" ? "−" : "";
        const lineThreads = threads.filter(t => t.fileId === file.id && t.lineId === line.id);
        return (
          <div key={line.id}>
            {line.type === "hunk" ? (
              <div dir="ltr" className="flex gap-2 bg-surface-muted/70 px-6 text-muted @max-[560px]:px-4">
                <span>{line.text}</span>
                {line.context && <span className="truncate">{line.context}</span>}
              </div>
            ) : (
              <div dir="ltr" className={cn("group relative grid grid-cols-[3rem_3rem_1.5rem_minmax(0,1fr)] items-start pe-4 @max-[560px]:grid-cols-[2.75rem_1.25rem_minmax(0,1fr)]",
                line.type === "add" && "bg-[color-mix(in_oklab,var(--tone-green)_10%,transparent)]",
                line.type === "del" && "bg-[color-mix(in_oklab,var(--tone-rose)_9%,transparent)]")}>
                <button type="button" ref={el => { lineRefs.current[ci] = el; }}
                  tabIndex={ci === focusLine ? 0 : -1}
                  aria-label={`Comment on ${line.type === "add" ? "added " : line.type === "del" ? "removed " : ""}line ${row.newNo ?? row.oldNo}`}
                  aria-expanded={commentOn === line.id}
                  onFocus={() => setFocusLine(ci)}
                  onClick={() => { setCommentOn(commentOn === line.id ? null : line.id); setDraft(""); setSuggestOn(false); }}
                  onKeyDown={e => {
                    const n = e.key === "ArrowDown" ? ci + 1 : e.key === "ArrowUp" ? ci - 1
                      : e.key === "Home" ? 0 : e.key === "End" ? codeRows.length - 1 : null;
                    if (n === null) return;
                    e.preventDefault();
                    const t = Math.min(Math.max(n, 0), codeRows.length - 1);
                    setFocusLine(t); lineRefs.current[t]?.focus();
                  }}
                  className="relative col-span-2 grid cursor-pointer grid-cols-2 text-end text-muted outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent/50 @max-[560px]:col-span-1 @max-[560px]:grid-cols-1">
                  <span className="pe-3 @max-[560px]:hidden">{row.oldNo ?? ""}</span>
                  <span className="pe-3">{row.newNo ?? ""}</span>
                  <span aria-hidden className="absolute start-[calc(100%-2px)] top-1/2 -translate-y-1/2 rounded-md bg-accent p-0.5 text-[var(--control-thumb)] opacity-0 transition-opacity delay-150 group-hover:opacity-100 @max-[560px]:hidden">
                    <Plus className="size-3" aria-hidden />
                  </span>
                </button>
                <span aria-hidden className={cn("text-center",
                  line.type === "add" && "text-[var(--tone-green)]",
                  line.type === "del" && "text-[var(--tone-rose)]")}>{sign}</span>
                <code className="min-w-0 ps-1 whitespace-pre-wrap [overflow-wrap:break-word]">
                  <span className="sr-only">{line.type === "add" ? "Added: " : line.type === "del" ? "Removed: " : ""}</span>
                  {highlight(line.text, file.language) || " "}
                </code>
              </div>
            )}
            {lineThreads.map(t => t.resolved && !openFolded.has(t.id) ? (
              <FoldedThread key={t.id} thread={t} applied={t.suggestion?.applied}
                onOpen={() => setOpenFolded(s => new Set(s).add(t.id))} />
            ) : (
              <ThreadBand key={t.id} thread={t} fileLines={file.lines} language={file.language}
                onHide={t.resolved ? () => setOpenFolded(s => { const n = new Set(s); n.delete(t.id); return n; }) : undefined}
                actions={actions} />
            ))}
            <AnimatePresence initial={false}>
              {commentOn === line.id && (
                <motion.div key="composer" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }} transition={pickTransition(reduced, motionTokens.spring.smooth)}
                  className="overflow-hidden border-y border-border-subtle bg-surface px-6 pb-3 font-sans @max-[560px]:px-4">
                  <Composer viewer={viewer} value={draft} onChange={setDraft} autoFocus
                    placeholder={`Comment on line ${row.newNo ?? row.oldNo}…`} submitLabel="Comment"
                    onSubmit={() => { onPostComment(row, draft.trim(), suggestOn ? suggestText : undefined); close(ci); }}
                    onCancel={() => close(ci)}
                    suggest={{
                      on: suggestOn, text: suggestText, setText: setSuggestText,
                      toggle: () => { if (!suggestOn) setSuggestText(line.text); setSuggestOn(!suggestOn); },
                    }} />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
