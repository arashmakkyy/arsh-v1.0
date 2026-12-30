import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check, ChevronRight, MessageSquarePlus } from "lucide-react";
import type { DiffLine, Person, ReviewThread } from "./types";
import { highlight } from "./syntax";
import { Orb, ghostBtn, primaryBtn } from "./parts";
import { cn } from "./cn";
import { motionTokens, pickTransition } from "./motion";

export interface ThreadActions {
  onApply: (t: ReviewThread) => void;
  onResolve: (t: ReviewThread, resolved: boolean) => void;
  onReply: (t: ReviewThread, body: string) => void;
}

function Band({ children, sticky }: { children: React.ReactNode; sticky?: boolean }) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }}
      exit={{ height: 0, opacity: 0 }} transition={pickTransition(reduced, motionTokens.spring.smooth)}
      className={cn("overflow-hidden", sticky && "sticky start-0")}
    >
      <div className="border-y border-border-subtle bg-surface px-6 py-2 font-sans @max-[560px]:px-4">{children}</div>
    </motion.div>
  );
}

export function FoldedThread({ thread, applied, onOpen }: {
  thread: ReviewThread; applied?: boolean; onOpen: () => void;
}) {
  const people = [...new Map(thread.comments.map(c => [c.author.id, c.author])).values()];
  return (
    <div className="border-y border-border-subtle bg-surface font-sans">
      <button type="button" onClick={onOpen} aria-expanded={false}
        className="flex h-10 w-full cursor-pointer items-center gap-2 px-6 text-start outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent/50 @max-[560px]:px-4">
        <Check className="size-3.5 shrink-0 text-[var(--tone-green)]" aria-hidden />
        <span className="text-[12.5px] leading-[18px] font-medium" dir="auto">
          {applied ? "Suggestion applied" : "Resolved"}
          <span className="font-normal text-muted"> · {thread.label}</span>
        </span>
        <span className="ms-1 flex -space-x-1.5" dir="ltr">
          {people.map(p => <Orb key={p.id} person={p} size={18} className="ring-2 ring-surface" />)}
        </span>
        <ChevronRight className="size-3.5 text-muted rtl:-scale-x-100" aria-hidden />
      </button>
    </div>
  );
}

export function ThreadBand({ thread, fileLines, language, actions, onHide }: {
  thread: ReviewThread; fileLines: DiffLine[]; language: "ts" | "md";
  actions: ThreadActions; onHide?: () => void;
}) {
  const [replying, setReplying] = useState(false);
  const [draft, setDraft] = useState("");
  const sug = thread.suggestion && !thread.suggestion.applied ? thread.suggestion : undefined;
  const removed = sug ? fileLines.filter(l => sug.replaces.includes(l.id)) : [];
  const post = () => { if (draft.trim()) { actions.onReply(thread, draft.trim()); setDraft(""); setReplying(false); } };
  return (
    <Band sticky>
      <div className="max-w-[640px] py-0.5">
        <div className="flex items-center justify-between">
          <p className="text-xs leading-[17.4px] font-medium text-secondary" dir="auto">{thread.label}</p>
          {onHide && <button type="button" onClick={onHide} className={cn(ghostBtn, "h-7 px-2 text-xs")}>Hide</button>}
        </div>
        {thread.comments.map((c, i) => (
          <div key={c.id} className={i === 0 ? "mt-2.5" : "mt-4"}>
            <div className="flex items-center gap-2">
              <Orb person={c.author} size={22} />
              <span className="text-[13px] leading-[18.85px] font-medium" dir="auto">{c.author.name}</span>
              <span className="text-xs leading-[17.4px] text-muted" dir="auto">{c.time}</span>
            </div>
            <p className="mt-1 ps-[30px] text-[13px] leading-[19px] text-secondary" dir="auto">{c.body}</p>
          </div>
        ))}
        {sug && (
          <div className="ms-[30px] mt-3 overflow-hidden rounded-[14px] border border-border">
            <p className="px-3.5 py-2 text-xs leading-[17.4px] font-medium text-secondary">Suggested change</p>
            <div dir="ltr" className="font-mono text-xs leading-[22px]">
              {removed.map(l => (
                <div key={l.id} className="flex bg-[color-mix(in_oklab,var(--tone-rose)_10%,transparent)] px-3.5 leading-[22px]">
                  <span className="w-5 shrink-0 text-[var(--tone-rose)]">−</span>
                  <span className="sr-only">Remove:</span>
                  <code className="whitespace-pre-wrap break-all">{highlight(l.text, language)}</code>
                </div>
              ))}
              {sug.lines.map((text, i) => (
                <div key={i} className="flex bg-[color-mix(in_oklab,var(--tone-green)_11%,transparent)] px-3.5">
                  <span className="w-5 shrink-0 text-[var(--tone-green)]">+</span>
                  <span className="sr-only">Add:</span>
                  <code className="whitespace-pre-wrap break-all">{highlight(text, language)}</code>
                </div>
              ))}
            </div>
          </div>
        )}
        <AnimatePresence initial={false}>
          {replying && (
            <motion.div key="reply" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
              <Composer viewer={undefined} value={draft} onChange={setDraft} autoFocus
                placeholder="Reply…" submitLabel="Reply" onSubmit={post}
                onCancel={() => { setReplying(false); setDraft(""); }} />
            </motion.div>
          )}
        </AnimatePresence>
        {!replying && (
          <div className="mt-3 flex flex-wrap items-center gap-1 ps-[30px] @max-[560px]:ps-0">
            {sug && (
              <button type="button" onClick={() => actions.onApply(thread)}
                className={cn(primaryBtn, "me-1 h-[34px] rounded-xl px-3.5")}>Apply suggestion</button>
            )}
            <button type="button" onClick={() => setReplying(true)} className={ghostBtn}>Reply</button>
            <button type="button" onClick={() => actions.onResolve(thread, !thread.resolved)} className={ghostBtn}>
              {thread.resolved ? "Reopen" : "Resolve"}
            </button>
          </div>
        )}
      </div>
    </Band>
  );
}

export function Composer({ viewer, value, onChange, onSubmit, onCancel, placeholder, submitLabel, autoFocus, suggest }: {
  viewer?: Person; value: string; onChange: (v: string) => void;
  onSubmit: () => void; onCancel: () => void; placeholder: string;
  submitLabel: string; autoFocus?: boolean;
  suggest?: { on: boolean; toggle: () => void; text: string; setText: (v: string) => void };
}) {
  const ref = useRef<HTMLTextAreaElement>(null);
  useEffect(() => { if (autoFocus) ref.current?.focus(); }, [autoFocus]);
  const key = (e: React.KeyboardEvent) => {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") { e.preventDefault(); onSubmit(); }
    if (e.key === "Escape") { e.preventDefault(); onCancel(); }
  };
  return (
    <div className="mt-3 max-w-[640px] ps-[30px] @max-[560px]:ps-0">
      <div className="flex items-start gap-2">
        {viewer && <Orb person={viewer} size={22} className="mt-1.5" />}
        <div className="min-w-0 flex-1 overflow-hidden rounded-[14px] border border-border bg-surface focus-within:ring-2 focus-within:ring-accent/40">
          <textarea ref={ref} value={value} onChange={e => onChange(e.target.value)} onKeyDown={key}
            placeholder={placeholder} rows={3} dir="auto" aria-label={placeholder}
            className="w-full resize-none bg-transparent px-3.5 py-2.5 text-[13px] leading-[19px] outline-none placeholder:text-muted" />
          {suggest?.on && (
            <textarea value={suggest.text} onChange={e => suggest.setText(e.target.value)} onKeyDown={key}
              rows={2} dir="ltr" aria-label="Suggested change" spellCheck={false}
              className="w-full resize-none border-t border-border-subtle bg-[color-mix(in_oklab,var(--tone-green)_8%,transparent)] px-3.5 py-2 font-mono text-xs leading-[22px] outline-none" />
          )}
        </div>
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-1 ps-[30px] @max-[560px]:ps-0">
        {suggest && (
          <button type="button" aria-pressed={suggest.on} onClick={suggest.toggle}
            className={cn(ghostBtn, suggest.on && "bg-accent-subtle text-accent")}>
            <MessageSquarePlus className="size-3.5" aria-hidden /> Suggest a change
          </button>
        )}
        <span className="flex-1" />
        <button type="button" onClick={onCancel} className={ghostBtn}>Cancel</button>
        <button type="button" onClick={onSubmit} disabled={!value.trim() && !suggest?.text.trim()}
          className={cn(primaryBtn, "h-[34px] rounded-xl px-3.5 disabled:opacity-50")}>{submitLabel}</button>
      </div>
    </div>
  );
}
