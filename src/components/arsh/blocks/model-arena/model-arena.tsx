import { useEffect, useRef } from "react";
import { ArrowLeft, ArrowRight, Check, Equal, Play, Square, ThumbsDown, Trophy } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { cn } from "./cn";
import { motionTokens, pickTransition } from "./motion";
import { AnswerBody, Leaderboard, StatusPill } from "./parts";
import { useArena, type Side } from "./use-arena";
import type { ArenaChoice, ArenaModel, ModelArenaProps } from "./types";

export function ModelArena(props: ModelArenaProps) {
  const {
    rootRef, round, pair, prompt, setPrompt, promptIdx, setPromptIdx, prompts, contestants,
    blind, setBlind, sides, phase, choice, standings, setStandings, votes, setVotes,
    lbOpen, setLbOpen, lbUpdated, setLbUpdated, tab, setTab, now, announce, setAnnounce,
    revealed, reduced, startRound, stop, vote, nextRound, runCurrent, runSide, setPhase,
  } = useArena(props);
  const { className } = props;
  useEffect(() => {
    if (!lbOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setLbOpen(false); };
    const onDown = (e: PointerEvent) => {
      if (!(e.target as HTMLElement).closest("[data-arena-lb]")) setLbOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => { document.removeEventListener("keydown", onKey); document.removeEventListener("pointerdown", onDown); };
  }, [lbOpen, setLbOpen]);
  return (
    <div ref={rootRef} className={cn("@container relative w-full max-w-[800px] rounded-[20px] border border-border bg-surface text-[13px] leading-[18.85px] tracking-[-0.065px] text-foreground",
      "[--ma-accent:var(--accent)] dark:[--ma-accent:oklch(from_var(--accent)_calc(min(l_+_0.06,0.72))_c_h)]", className)}>
      <header className="flex h-[52px] items-center gap-1.5 ps-5 pe-2.5 pt-2">
        <h2 className="font-[family-name:var(--font-display)] text-[15px] leading-[16.5px] font-medium tracking-[-0.45px]">Arena</h2>
        <span className="text-muted" aria-hidden>·</span>
        <span className="text-muted">Round <span className="tabular-nums">{round}</span></span>
        <div className="ms-auto flex items-center gap-1.5">
          <div className="relative" data-arena-lb>
            <button type="button" aria-haspopup="dialog" aria-expanded={lbOpen}
              aria-label={lbUpdated ? "Leaderboard, updated by your vote" : "Leaderboard"}
              onClick={() => { setLbOpen((o) => !o); setLbUpdated(false); }}
              className="inline-flex h-8 items-center gap-2 rounded-[13px] px-3 font-medium text-secondary outline-none transition-colors hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-[color:var(--ma-accent)] @max-[479px]:w-11 @max-[479px]:justify-center">
              <Trophy size={14} strokeWidth={1.5} />
              <span className="@max-[479px]:hidden">Leaderboard</span>
            </button>
            <AnimatePresence>
              {lbOpen && (
                <motion.div role="dialog" aria-label="Leaderboard"
                  initial={reduced ? { opacity: 0 } : { opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                  transition={{ duration: 0.16 }}
                  className="absolute end-0 top-full z-30 mt-2"
                  onKeyDown={(e) => { if (e.key === "Escape") setLbOpen(false); }}>
                  <Leaderboard models={contestants} standings={standings} votes={votes}
                    onReset={() => { setStandings({}); setVotes(0); setAnnounce("Leaderboard reset."); }} />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          <button type="button" role="switch" aria-checked={blind} aria-label="Blind"
            onClick={() => setBlind((b) => !b)}
            className="inline-flex h-8 items-center gap-2.5 rounded-[13px] ps-2 pe-1.5 text-secondary outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--ma-accent)]">
            Blind
            <span aria-hidden className={cn("relative h-6 w-[42px] shrink-0 rounded-full p-[3px] transition-colors",
              blind ? "bg-[color:var(--ma-accent)]" : "bg-[color:var(--control-track)]")}>
              <motion.span layout transition={pickTransition(reduced, motionTokens.spring.snappy)}
                className={cn("block h-[18px] w-[18px] rounded-full bg-white shadow", blind && "ms-auto")} />
            </span>
          </button>
        </div>
      </header>

      <form className="px-5 pt-1.5 pb-3.5" onSubmit={(e) => { e.preventDefault(); if (phase !== "running") runCurrent(); }}>
        <div className="flex h-12 items-center gap-2 rounded-[14px] border border-border bg-surface ps-4 pe-[5px] focus-within:border-[color:var(--ma-accent)]">
          <label htmlFor="arena-prompt" className="sr-only">Prompt for both models</label>
          <input id="arena-prompt" value={prompt} onChange={(e) => setPrompt(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape" && phase === "running") stop();
              if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) { e.preventDefault(); if (phase !== "running") runCurrent(); }
            }}
            className="min-w-0 flex-1 truncate bg-transparent text-[13px] outline-none placeholder:text-muted" placeholder="Prompt for both models" />
          {phase === "running" ? (
            <button type="button" onClick={stop}
              className="inline-flex h-8 w-[112px] shrink-0 items-center justify-center gap-2 rounded-[13px] bg-[color:var(--ma-accent)] px-3 font-medium text-white outline-none transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-[color:var(--ma-accent)] @max-[479px]:w-[71px]">
              <Square size={12} strokeWidth={1.5} fill="currentColor" /> Stop
            </button>
          ) : (
            <button type="submit" aria-keyshortcuts="Control+Enter Meta+Enter"
              className="inline-flex h-8 w-[112px] shrink-0 items-center justify-center gap-2 rounded-[13px] bg-[color:var(--ma-accent)] px-3 font-medium text-white outline-none transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-[color:var(--ma-accent)] @max-[479px]:w-[71px]">
              <Play size={12} strokeWidth={1.5} /> Run
              <span aria-hidden className="text-xs font-normal opacity-70 @max-[479px]:hidden">Ctrl ↵</span>
            </button>
          )}
        </div>
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {prompts.map((p, i) => (
            <button key={p.id} type="button"
              onClick={() => { setPromptIdx(i); setPrompt(p.text); startRound(pair, p.text, p.id); }}
              className={cn("h-7 rounded-full border px-[11px] text-xs leading-[17.4px] whitespace-nowrap outline-none transition-colors focus-visible:ring-2 focus-visible:ring-[color:var(--ma-accent)]",
                prompt === p.text
                  ? "border-[color:color-mix(in_oklab,var(--ma-accent)_40%,transparent)] bg-[color:color-mix(in_oklab,var(--ma-accent)_8%,var(--surface))] text-[color:var(--ma-accent)]"
                  : "border-border text-secondary hover:bg-surface-muted")}>
              {p.label}
            </button>
          ))}
        </div>
      </form>

      <div role="tablist" aria-label="Answers" className="mx-5 mt-3.5 mb-0 hidden rounded-[14px] bg-surface-muted p-1 @max-[559px]:grid @max-[559px]:grid-cols-2">
        {pair.map((model, idx) => (
          <button key={idx} type="button" role="tab" aria-selected={tab === idx} tabIndex={tab === idx ? 0 : -1}
            onClick={() => setTab(idx)}
            onKeyDown={(e) => {
              if (e.key === "ArrowRight" || e.key === "ArrowLeft") setTab(1 - idx);
              if (e.key === "Home") setTab(0);
              if (e.key === "End") setTab(1);
            }}
            className={cn("relative flex h-[52px] flex-col items-start justify-center gap-1 rounded-[11px] px-3 text-start outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--ma-accent)]",
              tab === idx ? "bg-surface shadow-sm" : "text-secondary")}>
            <span className={cn("font-medium", tab === idx && "text-[color:var(--ma-accent)]")}>
              {revealed ? (model.shortName ?? model.name) : `Model ${idx === 0 ? "A" : "B"}`}
            </span>
            <StatusPill status={sides[idx]!.status} short />
          </button>
        ))}
      </div>

      <div className="grid border-t border-border @min-[560px]:grid-cols-2 @max-[559px]:border-t-0">
        {pair.map((model, idx) => (
          <Pane key={idx} idx={idx} model={model} side={sides[idx]!} revealed={revealed} now={now}
            hiddenOnNarrow={tab !== idx}
            onRetry={() => { setPhase("running"); void runSide(idx, model, prompt, prompts[promptIdx]?.id ?? "sql").then(() => setPhase("voting")); }} />
        ))}
      </div>

      <div className="border-t border-border px-5 py-3 pe-3">
        {phase === "revealed" && choice ? (
          <div className="flex h-9 items-center gap-4">
            <span className="inline-flex items-center gap-2">
              <Check size={14} strokeWidth={1.5} className="text-[color:var(--success)]" />
              {choice === "tie" ? "It's a tie" : choice === "bad" ? "Both marked bad" : (
                <>You picked {pair[choice === "a" ? 0 : 1].mark && (() => { const M = pair[choice === "a" ? 0 : 1].mark!; return <M size={16} />; })()}
                  <bdi dir="ltr" className="font-medium">{pair[choice === "a" ? 0 : 1].name}</bdi></>
              )}
            </span>
            <button type="button" onClick={nextRound}
              className="ms-auto inline-flex h-8 items-center gap-2 rounded-[13px] bg-[color:var(--ma-accent)] px-3 font-medium text-white outline-none transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-[color:var(--ma-accent)]">
              Next round <ArrowRight size={14} strokeWidth={1.5} />
            </button>
          </div>
        ) : (
          <div className="flex h-9 items-center gap-4 @max-[479px]:block @max-[479px]:h-auto">
            <p className="text-secondary @max-[479px]:sr-only">Which answer is better?</p>
            <div role="group" aria-label="Vote" className="ms-auto flex gap-1.5 @max-[479px]:grid @max-[479px]:grid-cols-2">
              {([
                ["a", "A is better", <ArrowLeft key="i" size={14} strokeWidth={1.5} />],
                ["tie", "Tie", <Equal key="i" size={14} strokeWidth={1.5} />],
                ["b", "B is better", <ArrowRight key="i" size={14} strokeWidth={1.5} />],
                ["bad", "Both bad", <ThumbsDown key="i" size={14} strokeWidth={1.5} />],
              ] as Array<[ArenaChoice, string, React.ReactNode]>).map(([c, label, icon]) => (
                <button key={c} type="button" disabled={phase !== "voting"} onClick={() => vote(c)}
                  className="inline-flex h-8 items-center justify-center gap-2 rounded-[13px] border border-border bg-surface px-3 font-medium whitespace-nowrap outline-none transition-colors hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-[color:var(--ma-accent)] disabled:opacity-50 @max-[479px]:px-1">
                  {c === "b" ? <>{label}{icon}</> : <>{icon}{label}</>}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
      <p aria-live="polite" className="sr-only">{announce}</p>
    </div>
  );
}

function Pane({ idx, model, side, revealed, now, hiddenOnNarrow, onRetry }: {
  idx: number; model: ArenaModel; side: Side; revealed: boolean; now: number;
  hiddenOnNarrow: boolean; onRetry: () => void;
}) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const followRef = useRef(true);
  useEffect(() => {
    const el = scrollRef.current;
    if (el && followRef.current) el.scrollTop = el.scrollHeight;
  }, [side.text]);
  const Mark = model.mark;
  const ttft = side.ttftMs != null ? side.ttftMs / 1000 : null;
  return (
    <section aria-label={revealed ? `Model ${idx === 0 ? "A" : "B"}, ${model.name}` : `Model ${idx === 0 ? "A" : "B"}`}
      className={cn("min-w-0", idx === 1 && "@min-[560px]:border-s @min-[560px]:border-border", hiddenOnNarrow && "@max-[559px]:hidden")}>
      <header className="flex h-12 items-center justify-between gap-2 ps-5 pe-3 pt-1 @max-[559px]:hidden">
        <span className="inline-flex min-w-0 items-center gap-2 font-medium">
          {revealed && Mark && <Mark size={16} className="shrink-0" />}
          <bdi dir="ltr" className="truncate">{revealed ? model.name : `Model ${idx === 0 ? "A" : "B"}`}</bdi>
        </span>
        <StatusPill status={side.status} />
      </header>
      <div ref={scrollRef} dir="ltr" tabIndex={0} aria-busy={side.status === "thinking" || side.status === "writing"}
        aria-label={`Model ${idx === 0 ? "A" : "B"} answer`}
        onScroll={(e) => { const el = e.currentTarget; followRef.current = el.scrollHeight - el.scrollTop - el.clientHeight < 24; }}
        className="h-[272px] overflow-y-auto px-5 pt-2 pb-[18px] outline-none [mask-image:linear-gradient(to_bottom,transparent,black_9px)] focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[color:var(--ma-accent)] @max-[559px]:h-[300px] @max-[559px]:pt-3">
        {side.status === "failed" ? (
          <div className="space-y-3">
            <p className="text-[color:var(--danger)]">{side.error}</p>
            {side.retryable && (
              <button type="button" onClick={onRetry}
                className="inline-flex h-8 items-center rounded-[13px] border border-border px-3 font-medium outline-none hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-[color:var(--ma-accent)]">
                Retry
              </button>
            )}
          </div>
        ) : side.text ? (
          <AnswerBody text={side.text} />
        ) : (
          <p className="animate-pulse text-muted">Thinking…</p>
        )}
      </div>
      <dl dir="ltr" className="flex min-h-[46px] flex-wrap gap-x-2 @max-[479px]:items-center gap-y-0.5 px-5 pt-2 pb-3.5 @max-[479px]:min-h-[60.8px] text-xs leading-[17.4px] text-muted">
        <div className="flex gap-[5px]"><dt>First token</dt><dd className="text-foreground tabular-nums">{ttft != null ? `${ttft.toFixed(2)}s` : "—"}</dd></div>
        <span aria-hidden>·</span>
        <div className="flex gap-[5px]"><dt className="sr-only">Speed</dt><dd className="text-foreground tabular-nums">{side.speed || "—"}</dd><span>tok/s</span></div>
        <span aria-hidden className="@max-[479px]:hidden">·</span>
        <div className="flex gap-[5px] @max-[479px]:basis-full"><dt className="sr-only">Cost</dt><dd className="text-foreground tabular-nums">${side.cost.toFixed(4)}</dd></div>
        <span className="sr-only">{now ? "" : ""}</span>
      </dl>
    </section>
  );
}
