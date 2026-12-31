import { Check, ChevronDown, Copy, CornerDownRight, LoaderCircle, RotateCcw } from "lucide-react";
import { ANSWER, QUERIES, type AnswerBlock } from "./data";
import { SourceMark } from "./marks";
import type { ResearchSource } from "./types";
import { motion, useReducedMotion } from "motion/react";
import { motionTokens, pickTransition } from "./motion";
import { cn } from "./cn";

export function Steps({ phase, seconds, read, total, open, onToggle, doneQueries }: {
  phase: string; seconds: number; read: number; total: number; open: boolean;
  onToggle: () => void; doneQueries: number;
}) {
  const label = phase === "researching"
    ? <>Researching <span className="text-muted">·</span> {seconds}s <span className="text-muted">·</span> {read} of {total} read</>
    : <>Researched for {seconds}s <span className="text-muted">·</span> {total} sources</>;
  return (
    <div className="-ms-0.5">
      <button type="button" aria-expanded={open} onClick={onToggle}
        className="flex h-8 items-center gap-2 rounded-xl px-3 text-[13px] font-medium text-secondary outline-none transition-colors hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-accent/50">
        <bdi dir="ltr" className="flex items-center gap-1.5">{label}</bdi>
        <ChevronDown size={14} strokeWidth={1.5} className={cn("text-muted transition-transform", open && "rotate-180")} />
      </button>
      {open && (
        <ul className="ms-[18px] border-s border-border py-1 ps-5">
          {QUERIES.map((q, i) => (
            <li key={q.label} className="flex h-[30px] items-center gap-2.5 text-[13px] text-secondary">
              {i < doneQueries
                ? <Check size={14} strokeWidth={1.5} className="shrink-0 text-muted" />
                : <LoaderCircle size={14} strokeWidth={1.5} className="shrink-0 animate-spin text-muted motion-reduce:animate-none" />}
              <bdi dir="ltr" className="min-w-0 flex-1 truncate">{q.label}</bdi>
              <span className="text-[12px] text-muted @max-[520px]:hidden"><bdi dir="ltr">{q.results} results</bdi></span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function Sources({ sources, open, onToggle, expanded, onExpand, highlight, progress }: {
  sources: ResearchSource[]; open: boolean; onToggle: () => void;
  expanded: string | null; onExpand: (id: string | null) => void;
  highlight: number | null; progress: Record<string, number>;
}) {
  if (!sources.length) return null;
  return (
    <div className="mt-2">
      <button type="button" aria-expanded={open} onClick={onToggle}
        className="flex h-8 items-center gap-2 rounded-xl border border-border bg-surface px-3 text-[13px] font-medium text-foreground outline-none transition-colors hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-accent/50">
        <span className="flex items-center gap-1.5 ps-[3px]">
          {sources.slice(0, 5).map((src) => <SourceMark key={src.id} id={src.id} domain={src.domain} size={14} />)}
        </span>
        <bdi dir="ltr">{sources.length} sources</bdi>
        <ChevronDown size={14} strokeWidth={1.5} className={cn("text-muted transition-transform", open && "rotate-180")} />
      </button>
      {open && (
        <ul className="mt-2">
          {sources.map((src, i) => {
            const pct = Math.round((progress[src.id] ?? 1) * 100);
            const isOpen = expanded === src.id;
            return (
              <li key={src.id} id={`research-source-${src.id}`}
                className={cn("rounded-xl transition-colors", highlight === i + 1 && "bg-accent-subtle")}>
                <button type="button" aria-expanded={isOpen} onClick={() => onExpand(isOpen ? null : src.id)}
                  className="flex w-full items-center gap-2 rounded-xl ps-[13px] pe-3 py-[9px] text-start outline-none hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-accent/50">
                  <SourceMark id={src.id} domain={src.domain} size={16} />
                  <span className="min-w-0 flex-1">
                    <bdi dir="ltr" className="block truncate text-[13px] leading-[17.5px] text-foreground">{src.title}</bdi>
                    <bdi dir="ltr" className="block text-[12px] leading-4 text-muted">{src.domain}{src.date ? ` · ${src.date}` : ""}</bdi>
                  </span>
                  <span role="img" aria-label={pct < 100 ? `Reading, ${pct} percent` : `Source ${i + 1}`}
                    className="relative flex size-[18px] shrink-0 items-center justify-center rounded-full text-[10px] text-secondary"
                    style={{ background: `conic-gradient(var(--accent) ${pct}%, var(--border) 0)` }}>
                    <span className="flex size-[14px] items-center justify-center rounded-full bg-surface">{i + 1}</span>
                  </span>
                </button>
                {isOpen && (
                  <div className="pb-1 ps-9 pe-2.5">
                    {src.snippet && <p className="text-[12px] leading-[18px] text-secondary"><bdi dir="ltr">{src.snippet}</bdi></p>}
                    <a href={src.url} target="_blank" rel="noreferrer" className="text-[12px] leading-[16.8px] text-muted underline-offset-2 hover:underline">
                      <bdi dir="ltr">{src.url.replace("https://", "")}</bdi>
                    </a>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

function Chip({ n, sources, onHover, onClick }: { n: number; sources: ResearchSource[]; onHover: (n: number | null) => void; onClick: (n: number) => void }) {
  const src = sources[n - 1];
  return (
    <button type="button" aria-label={`Source ${n}${src ? `: ${src.title}` : ""}`}
      onMouseEnter={() => onHover(n)} onMouseLeave={() => onHover(null)}
      onFocus={() => onHover(n)} onBlur={() => onHover(null)} onClick={() => onClick(n)}
      className="mx-0.5 inline-flex h-[17px] min-w-[18px] -translate-y-[3px] items-center justify-center rounded-full border border-border bg-surface px-1 align-middle text-[10.5px] leading-none text-secondary outline-none transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-accent/50">
      {n}
    </button>
  );
}

function renderText(block: AnswerBlock, budget: { left: number }, sources: ResearchSource[], onHover: (n: number | null) => void, onClick: (n: number) => void) {
  const parts = block.text.split(/(\[\d+\])/g);
  const out: React.ReactNode[] = [];
  parts.forEach((part, pi) => {
    const m = part.match(/^\[(\d+)\]$/);
    if (m) { if (budget.left > 0) out.push(<Chip key={pi} n={Number(m[1])} sources={sources} onHover={onHover} onClick={onClick} />); return; }
    const words = part.split(/(?<=\s)/);
    for (const w of words) {
      if (budget.left <= 0) break;
      if (w.trim()) budget.left -= 1;
      out.push(w);
    }
  });
  return out;
}

export function Answer({ words, sources, highlight, onHover, onChip }: {
  words: number; sources: ResearchSource[]; highlight: number | null;
  onHover: (n: number | null) => void; onChip: (n: number) => void;
}) {
  const budget = { left: words };
  return (
    <div className="mt-4 font-[family-name:var(--font-display)] text-[15px] leading-[24.75px] text-foreground" aria-busy={words < 9999}>
      {ANSWER.map((block, i) => {
        if (budget.left <= 0) return null;
        const lit = highlight !== null && (block.cites?.includes(highlight) || block.text.includes(`[${highlight}]`));
        const cls = cn("rounded-md transition-colors", lit && "bg-accent-subtle");
        if (block.kind === "heading") {
          const take = Math.min(budget.left, block.text.split(" ").length); budget.left -= take;
          return <h4 key={i} className={cn(cls, "mt-[19.5px] text-[15px] font-medium leading-[16.5px] first:mt-0")}><bdi dir="ltr">{block.text.split(" ").slice(0, take).join(" ")}</bdi></h4>;
        }
        const boldWords = block.bold ? block.bold.split(" ").length : 0;
        const boldTake = Math.min(budget.left, boldWords); budget.left -= boldTake;
        const body = renderText(block, budget, sources, onHover, onChip);
        const chips = budget.left > 0 || body.length ? (block.cites ?? []).map((n) => <Chip key={n} n={n} sources={sources} onHover={onHover} onClick={onChip} />) : null;
        const inner = <><bdi dir="ltr">{block.bold && <strong className="font-medium">{block.bold.split(" ").slice(0, boldTake).join(" ")} </strong>}{body}</bdi>{chips}</>;
        if (block.kind === "bullet")
          return (
            <ul key={i} className={i === 2 ? "mt-[12.8px]" : "mt-[6.8px]"}>
              <li className={cn(cls, "relative ms-[18.8px] ps-[3px] before:absolute before:-start-[18.8px] before:top-[11px] before:size-[5px] before:rounded-full before:bg-muted")}>{inner}</li>
            </ul>
          );
        return <p key={i} className={cn(cls, block.kind === "lead" ? "font-medium" : "mt-[12.8px]")}>{inner}</p>;
      })}
    </div>
  );
}

export function Actions({ phase, seconds, words, onStop, onCopy, onRerun, copied }: {
  phase: string; seconds: number; words: number; onStop: () => void; onCopy: () => void; onRerun: () => void; copied: boolean;
}) {
  const reduced = useReducedMotion();
  const btn = "flex h-8 items-center gap-2 rounded-xl px-3 text-[13px] font-medium text-secondary outline-none transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-accent/50";
  if (phase !== "done")
    return (
      <div className="mt-6 flex h-8 items-center gap-2">
        <button type="button" onClick={onStop} className={cn(btn, "-ms-3")}>
          <span className="size-2 rounded-full bg-secondary" /> Stop
        </button>
        {words > 0 && <span className="text-[12px] text-muted"><bdi dir="ltr">{words} words</bdi></span>}
      </div>
    );
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={pickTransition(reduced, motionTokens.spring.smooth)} className="mt-6 flex h-8 items-center gap-1">
      <button type="button" onClick={onCopy} className={cn(btn, "-ms-3 min-w-20 justify-start")}>
        {copied ? <Check size={15} strokeWidth={1.5} /> : <Copy size={15} strokeWidth={1.5} />} {copied ? "Copied" : "Copy"}
      </button>
      <button type="button" onClick={onRerun} className={btn}>
        <RotateCcw size={15} strokeWidth={1.5} /> Rerun
      </button>
      <span className="ms-2 text-[12px] text-muted"><bdi dir="ltr">{seconds}s · 22.5k tokens</bdi></span>
    </motion.div>
  );
}

export function FollowUps({ questions, onAsk }: { questions: string[]; onAsk: (q: string) => void }) {
  return (
    <div className="mt-4">
      <p className="text-[12px] leading-[16.8px] text-muted">Follow up</p>
      <ul className="mt-1">
        {questions.map((q) => (
          <li key={q}>
            <button type="button" onClick={() => onAsk(q)}
              className="-ms-3 flex min-h-10 w-full items-center gap-2.5 rounded-xl px-3 py-2 text-start text-[13px] text-secondary outline-none transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-accent/50">
              <CornerDownRight size={15} strokeWidth={1.5} className="shrink-0 text-muted rtl:-scale-x-100" />
              <bdi dir="ltr">{q}</bdi>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
