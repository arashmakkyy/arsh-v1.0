import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowUp, Plus, Square } from "lucide-react";
import { ANSWER, ANSWER_MARKDOWN, QUERIES, SAMPLE_QUESTION, SOURCES, SUGGESTIONS } from "./data";
import { Actions, Answer, FollowUps, Sources, Steps } from "./parts";
import type { ResearchRunProps, ResearchSource, ResearchTurn } from "./types";
import { cn } from "./cn";

const TOTAL_WORDS = ANSWER.reduce((n, b) => n + b.text.replace(/\[\d+\]/g, "").split(/\s+/).filter(Boolean).length + (b.bold?.split(" ").length ?? 0), 0);
type Phase = "idle" | "researching" | "writing" | "done";

export function ResearchRun({ question = SAMPLE_QUESTION, autoStart = true, onAsk, suggestions = SUGGESTIONS, pace = 70, onComplete, title, className }: ResearchRunProps) {
  const [phase, setPhase] = useState<Phase>(autoStart ? "researching" : "idle");
  const [current, setCurrent] = useState(question);
  const [seconds, setSeconds] = useState(0);
  const [researchSeconds, setResearchSeconds] = useState(0);
  const [doneQueries, setDoneQueries] = useState(0);
  const [sources, setSources] = useState<ResearchSource[]>([]);
  const [progress, setProgress] = useState<Record<string, number>>({});
  const [words, setWords] = useState(0);
  const [stepsOpen, setStepsOpen] = useState(true);
  const [sourcesOpen, setSourcesOpen] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [highlight, setHighlight] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);
  const [draft, setDraft] = useState("");
  const [scrolled, setScrolled] = useState(false);
  const timers = useRef<number[]>([]);
  const threadRef = useRef<HTMLDivElement>(null);
  const history = useRef<ResearchTurn[]>([]);
  const runId = useRef(0);

  const clearTimers = () => { timers.current.forEach(clearTimeout); timers.current = []; };
  const later = (ms: number, fn: () => void) => { timers.current.push(window.setTimeout(fn, ms)); };

  const finish = useCallback((q: string) => {
    setPhase("done");
    const turn = { question: q, answer: ANSWER_MARKDOWN, sources: SOURCES };
    history.current = [...history.current, turn];
    onComplete?.(turn);
  }, [onComplete]);

  const start = useCallback((q: string) => {
    clearTimers();
    const id = ++runId.current;
    setCurrent(q); setPhase("researching"); setSeconds(0); setResearchSeconds(0);
    setDoneQueries(0); setSources([]); setProgress({}); setWords(0);
    setStepsOpen(true); setSourcesOpen(false); setExpanded(null); setHighlight(null); setCopied(false);
    if (onAsk) {
      const ctrl = new AbortController();
      (async () => {
        try {
          for await (const ev of onAsk(q, history.current, ctrl.signal)) {
            if (runId.current !== id) return;
            if (ev.type === "source") setSources((prev) => [...prev, ev.source]);
            if (ev.type === "read") setProgress((p) => ({ ...p, [ev.id]: ev.progress }));
            if (ev.type === "searched") setDoneQueries((n) => n + 1);
            if (ev.type === "text") { setPhase("writing"); setStepsOpen(false); setWords((w) => w + ev.text.split(/\s+/).filter(Boolean).length); }
            if (ev.type === "done") finish(q);
          }
        } catch { /* aborted */ }
      })();
      return;
    }
    QUERIES.forEach((_, i) => later(1400 + i * 1400, () => setDoneQueries(i + 1)));
    SOURCES.forEach((src, i) => {
      later(500 + i * 480, () => {
        setSources((prev) => [...prev, src]);
        setProgress((p) => ({ ...p, [src.id]: 0.15 }));
        later(700, () => setProgress((p) => ({ ...p, [src.id]: 0.6 })));
        later(1400, () => setProgress((p) => ({ ...p, [src.id]: 1 })));
      });
    });
    later(7000, () => { setResearchSeconds(7); setPhase("writing"); setStepsOpen(false); });
    const wordMs = Math.max(16, 6500 / Math.max(10, pace));
    for (let w = 1; w <= TOTAL_WORDS; w++) later(7000 + w * wordMs, () => setWords(w));
    later(7000 + TOTAL_WORDS * wordMs + 300, () => finish(q));
  }, [finish, onAsk, pace]);

  useEffect(() => { if (autoStart) start(question); return clearTimers; }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (phase !== "researching" && phase !== "writing") return;
    const t = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [phase]);
  useEffect(() => {
    const el = threadRef.current;
    if (el && phase !== "idle") el.scrollTop = el.scrollHeight;
  }, [words, sources.length, phase]);

  const stop = () => { clearTimers(); runId.current++; setResearchSeconds((r) => r || Math.max(1, seconds)); finish(current); };
  const copy = async () => {
    try { await navigator.clipboard.writeText(`${ANSWER_MARKDOWN}\n\nSources:\n${SOURCES.map((s, i) => `${i + 1}. ${s.title} — ${s.url}`).join("\n")}`); } catch { /* clipboard unavailable */ }
    setCopied(true); later(1600, () => setCopied(false));
  };
  const chipClick = (n: number) => {
    setSourcesOpen(true); setHighlight(n);
    later(60, () => document.getElementById(`research-source-${SOURCES[n - 1]?.id}`)?.scrollIntoView({ block: "nearest", behavior: "smooth" }));
  };
  const submit = () => { const q = draft.trim(); if (!q) return; setDraft(""); start(q); };
  const read = sources.filter((s) => (progress[s.id] ?? 0) >= 1).length;
  const running = phase === "researching" || phase === "writing";

  return (
    <section aria-label={title ?? "Research"} className={cn("@container flex h-full min-h-0 w-full flex-col bg-background font-[family-name:var(--font-body)] text-foreground", className)}>
      <header className="flex h-14 shrink-0 items-center gap-3 border-b border-border-subtle ps-[22px] pe-3 @max-[520px]:ps-4 @max-[520px]:pe-2.5">
        <h2 className="min-w-0 flex-1 truncate text-[13px] font-medium leading-[14.3px]">
          <bdi dir="auto">{title ?? (scrolled && phase !== "idle" ? current : "Research")}</bdi>
        </h2>
        <button type="button" onClick={() => { clearTimers(); runId.current++; setPhase("idle"); setWords(0); setSources([]); }}
          className="flex h-8 shrink-0 items-center gap-2 rounded-xl border border-border bg-surface px-3 text-[13px] font-medium outline-none transition-colors hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-accent/50">
          <Plus size={15} strokeWidth={1.5} /> New research
        </button>
      </header>
      <div className="flex min-h-0 flex-1">
        <div ref={threadRef} tabIndex={0} aria-label="Research thread"
          onScroll={(e) => setScrolled(e.currentTarget.scrollTop > 60)}
          className="min-w-0 flex-1 overflow-y-auto outline-none">
          <div className="w-full max-w-[748px] px-7 pt-7 pb-6 @max-[520px]:px-4 @max-[520px]:pe-[26px] @max-[520px]:pt-5">
            {phase === "idle" ? (
              <div className="pt-10">
                <h3 className="font-[family-name:var(--font-display)] text-[20px] font-medium leading-[22px]">What do you want to research?</h3>
                <ul className="mt-5 space-y-1">
                  {suggestions.map((s) => (
                    <li key={s}>
                      <button type="button" onClick={() => start(s)}
                        className="flex min-h-10 w-full items-center rounded-xl border border-border bg-surface px-3.5 py-2 text-start text-[13px] text-secondary outline-none transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-accent/50">
                        <bdi dir="ltr">{s}</bdi>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <article aria-label={current} className="pt-1 pb-7">
                <h3 className="font-[family-name:var(--font-display)] text-[20px] font-medium leading-[22px] @max-[520px]:text-[17px] @max-[520px]:leading-[18.7px]">
                  <bdi dir="ltr">{current}</bdi>
                </h3>
                <div className="mt-3">
                  <Steps phase={phase} seconds={phase === "researching" ? seconds : researchSeconds}
                    read={read} total={phase === "researching" ? sources.length : SOURCES.length}
                    open={stepsOpen} onToggle={() => setStepsOpen((o) => !o)} doneQueries={doneQueries} />
                </div>
                <div className="@min-[880px]:hidden">
                  <Sources sources={sources} open={sourcesOpen} onToggle={() => setSourcesOpen((o) => !o)}
                    expanded={expanded} onExpand={setExpanded} highlight={highlight} progress={progress} />
                </div>
                {phase === "writing" && words === 0 && (
                  <p className="mt-4 animate-pulse text-[15px] leading-[24.75px] text-muted motion-reduce:animate-none">Writing the answer</p>
                )}
                {words > 0 && <Answer words={phase === "done" ? TOTAL_WORDS : words} sources={SOURCES} highlight={highlight} onHover={setHighlight} onChip={chipClick} />}
                <Actions phase={phase} seconds={onAsk ? seconds : 21} words={words}
                  onStop={stop} onCopy={copy} onRerun={() => start(current)} copied={copied} />
                {phase === "done" && <FollowUps questions={SUGGESTIONS} onAsk={start} />}
                <div aria-live="polite" className="sr-only">
                  {phase === "done" ? `Answer ready, ${SOURCES.length} sources.` : ""}
                </div>
              </article>
            )}
          </div>
        </div>
        <aside aria-label="Sources" className="hidden w-[320px] shrink-0 overflow-y-auto border-s border-border-subtle px-4 py-5 @min-[880px]:block">
          <p className="text-[13px] font-medium">Sources <span className="ms-1 text-[12px] font-normal text-muted">{sources.length}</span></p>
          <div className="[&>div>button]:hidden">
            <Sources sources={sources} open onToggle={() => {}} expanded={expanded} onExpand={setExpanded} highlight={highlight} progress={progress} />
          </div>
        </aside>
      </div>
      <form className="mx-4 mb-4 flex shrink-0 items-end gap-2 rounded-[22px] border border-border bg-surface py-[7px] ps-4 pe-[7px] shadow-[var(--shadow-resting)] @max-[520px]:mx-2.5 @max-[520px]:mb-2.5"
        onSubmit={(e) => { e.preventDefault(); submit(); }}>
        <textarea value={draft} onChange={(e) => setDraft(e.target.value)} rows={1}
          placeholder="Ask a follow up" aria-label="Ask a follow up"
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); submit(); }
            if (e.key === "Escape" && running) stop();
          }}
          className="max-h-32 min-h-[32.8px] flex-1 resize-none bg-transparent py-[7px] text-[13px] leading-[18.85px] text-foreground outline-none placeholder:text-muted" />
        {running ? (
          <button type="button" aria-label="Stop research" onClick={stop}
            className="flex h-8 w-[42px] shrink-0 items-center justify-center rounded-xl bg-foreground text-background outline-none focus-visible:ring-2 focus-visible:ring-accent/50">
            <Square size={13} strokeWidth={1.5} fill="currentColor" />
          </button>
        ) : (
          <button type="submit" aria-label="Send question" disabled={!draft.trim()}
            className="flex h-8 w-[42px] shrink-0 items-center justify-center rounded-xl bg-foreground text-background outline-none transition-opacity disabled:opacity-40 focus-visible:ring-2 focus-visible:ring-accent/50">
            <ArrowUp size={16} strokeWidth={1.5} />
          </button>
        )}
      </form>
    </section>
  );
}
export default ResearchRun;
