import { useCallback, useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { arenaAnswers, arenaModels, arenaPrompts } from "./data";
import type { PaneStatus, Standing } from "./parts";
import { ArenaRunError, type ArenaChoice, type ArenaModel, type ModelArenaProps } from "./types";

export interface Side {
  status: PaneStatus;
  text: string;
  ttftMs: number | null;
  speed: number;
  cost: number;
  outputTokens: number;
  totalMs: number;
  error?: string;
  retryable?: boolean;
}
const freshSide = (): Side => ({ status: "thinking", text: "", ttftMs: null, speed: 0, cost: 0, outputTokens: 0, totalMs: 0 });
const PAIRS: Array<[number, number]> = [[0, 1], [2, 3], [4, 5], [6, 0], [1, 2], [3, 4], [5, 6]];
const estTokens = (text: string) => Math.max(1, Math.round(text.length / 4));
/** Seeded sample metrics for the scripted SQL pair (exact reference values). */
const SQL_METRICS = [{ ttftMs: 1330, speed: 166 }, { ttftMs: 630, speed: 149 }];
const SQL_METRICS_NARROW = [{ ttftMs: 1130, speed: 118 }, SQL_METRICS[1]!];
const costOf = (m: ArenaModel, prompt: string, out: number) =>
  (estTokens(prompt) * m.price.input + out * m.price.output) / 1_000_000;

export function useArena({
  contestants = arenaModels, prompts = arenaPrompts, run, onVote,
  defaultBlind = true, autoStart, initialStandings,
}: ModelArenaProps) {
  const reduced = useReducedMotion();
  const [round, setRound] = useState(1);
  const [pairIdx, setPairIdx] = useState(0);
  const [promptIdx, setPromptIdx] = useState(0);
  const [prompt, setPrompt] = useState(prompts[0]?.text ?? "");
  const [blind, setBlind] = useState(defaultBlind);
  const [sides, setSides] = useState<[Side, Side]>([freshSide(), freshSide()]);
  const [phase, setPhase] = useState<"idle" | "running" | "voting" | "revealed">("idle");
  const [choice, setChoice] = useState<ArenaChoice | null>(null);
  const [standings, setStandings] = useState<Record<string, Standing>>(initialStandings ?? {});
  const [votes, setVotes] = useState(0);
  const [lbOpen, setLbOpen] = useState(false);
  const [lbUpdated, setLbUpdated] = useState(false);
  const [tab, setTab] = useState(0);
  const [now, setNow] = useState(0);
  const [announce, setAnnounce] = useState("");
  const rootRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController[]>([]);
  const timersRef = useRef<number[]>([]);
  const startedRef = useRef(false);
  const pair: [ArenaModel, ArenaModel] = [
    contestants[(PAIRS[pairIdx % PAIRS.length]?.[0] ?? 0) % contestants.length] ?? contestants[0]!,
    contestants[(PAIRS[pairIdx % PAIRS.length]?.[1] ?? 1) % contestants.length] ?? contestants[1] ?? contestants[0]!,
  ];
  const revealed = phase === "revealed" || !blind;

  const patchSide = useCallback((idx: number, patch: Partial<Side>) => {
    setSides((prev) => {
      const next: [Side, Side] = [{ ...prev[0] }, { ...prev[1] }];
      next[idx] = { ...next[idx]!, ...patch };
      return next;
    });
  }, []);

  const finishSide = useCallback((idx: number, model: ArenaModel, promptText: string, text: string, ttft: number, started: number, outTokens?: number) => {
    const total = performance.now() - started;
    const tokens = outTokens ?? estTokens(text);
    patchSide(idx, {
      status: "done", text, ttftMs: ttft, totalMs: total, outputTokens: tokens,
      speed: Math.round(tokens / Math.max(0.1, (total - ttft) / 1000)), cost: costOf(model, promptText, tokens),
    });
    setSides((prev) => {
      const other = prev[1 - idx]!;
      if (other.status !== "done" && other.status !== "first") {
        const next: [Side, Side] = [{ ...prev[0] }, { ...prev[1] }];
        next[idx] = { ...next[idx]!, status: "first" };
        setAnnounce(`Model ${idx === 0 ? "A" : "B"} finished first.`);
        return next;
      }
      return prev;
    });
  }, [patchSide]);

  const runSide = useCallback(async (idx: number, model: ArenaModel, promptText: string, promptId: string) => {
    const started = performance.now();
    patchSide(idx, { ...freshSide(), status: "thinking" });
    if (run) {
      const ctrl = new AbortController();
      abortRef.current[idx] = ctrl;
      let text = "", ttft: number | null = null, outTokens: number | undefined;
      try {
        for await (const ev of run(model, promptText, ctrl.signal)) {
          const chunk = typeof ev === "string" ? ev : (ev.text ?? "");
          if (typeof ev !== "string" && ev.outputTokens != null) outTokens = ev.outputTokens;
          if (chunk && ttft == null) ttft = performance.now() - started;
          text += chunk;
          const tokens = outTokens ?? estTokens(text);
          patchSide(idx, { status: "writing", text, ttftMs: ttft, outputTokens: tokens, cost: costOf(model, promptText, tokens),
            speed: ttft ? Math.round(tokens / Math.max(0.1, (performance.now() - started - ttft) / 1000)) : 0 });
        }
        if (!ctrl.signal.aborted) finishSide(idx, model, promptText, text, ttft ?? performance.now() - started, started, outTokens);
      } catch (err) {
        if (ctrl.signal.aborted) return;
        patchSide(idx, { status: "failed", text, error: err instanceof Error ? err.message : "The model did not respond.",
          retryable: err instanceof ArenaRunError ? err.retryable : true });
      }
      return;
    }
    const answer = (arenaAnswers[promptId] ?? arenaAnswers.sql!)[idx] ?? "";
    const seeded = promptId === "sql"
      ? ((rootRef.current?.clientWidth ?? 769) < 560 ? SQL_METRICS_NARROW : SQL_METRICS)[idx]
      : undefined;
    const targetSpeed = seeded?.speed ?? (idx === 0 ? 132 + Math.random() * 28 : 118 + Math.random() * 26);
    const ttft = seeded?.ttftMs ?? (idx === 0 ? 850 + Math.random() * 450 : 600 + Math.random() * 350);
    const words = answer.split(/(?<=\s)/);
    await new Promise<void>((resolve) => {
      const t = window.setTimeout(resolve, reduced ? 0 : ttft);
      timersRef.current.push(t);
    });
    if (reduced) { finishSide(idx, model, promptText, answer, ttft, started); patchSide(idx, { speed: Math.round(targetSpeed) }); return; }
    let shown = 0;
    await new Promise<void>((resolve) => {
      const iv = window.setInterval(() => {
        shown = Math.min(words.length, shown + 3);
        const text = words.slice(0, shown).join("");
        const tokens = estTokens(text);
        patchSide(idx, { status: "writing", text, ttftMs: ttft, outputTokens: tokens,
          cost: costOf(model, promptText, tokens),
          speed: Math.round(targetSpeed * Math.min(1, shown / words.length + 0.25)) });
        if (shown >= words.length) { window.clearInterval(iv); resolve(); }
      }, 40);
      timersRef.current.push(iv);
    });
    finishSide(idx, model, promptText, answer, ttft, started);
    patchSide(idx, { speed: Math.round(targetSpeed) });
  }, [run, reduced, patchSide, finishSide]);

  const startRound = useCallback((pairForRound: [ArenaModel, ArenaModel], promptText: string, promptId: string) => {
    abortRef.current.forEach((c) => c.abort());
    timersRef.current.forEach((t) => { window.clearTimeout(t); window.clearInterval(t); });
    timersRef.current = [];
    setPhase("running");
    setChoice(null);
    setTab(0);
    setAnnounce(run ? "Run started." : "Run started. This preview is simulated.");
    void Promise.all([
      runSide(0, pairForRound[0], promptText, promptId),
      runSide(1, pairForRound[1], promptText, promptId),
    ]).then(() => {
      setPhase((p) => (p === "running" ? "voting" : p));
      setAnnounce("Both answers are ready. Vote to reveal the models.");
    });
  }, [run, runSide]);

  useEffect(() => {
    const shouldAuto = autoStart ?? !run;
    if (!shouldAuto || startedRef.current) return;
    const el = rootRef.current;
    if (!el) return;
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting) && !startedRef.current) {
        startedRef.current = true;
        startRound(pair, prompt, prompts[promptIdx]?.id ?? "sql");
        io.disconnect();
      }
    }, { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (phase !== "running") return;
    const iv = window.setInterval(() => setNow(performance.now()), 50);
    return () => window.clearInterval(iv);
  }, [phase]);

  useEffect(() => () => {
    abortRef.current.forEach((c) => c.abort());
    timersRef.current.forEach((t) => { window.clearTimeout(t); window.clearInterval(t); });
  }, []);

  const stop = () => {
    abortRef.current.forEach((c) => c.abort());
    timersRef.current.forEach((t) => { window.clearTimeout(t); window.clearInterval(t); });
    setSides((prev) => prev.map((s) => s.status === "done" || s.status === "first" ? s : { ...s, status: "stopped" as PaneStatus }) as [Side, Side]);
    setPhase("idle");
    setAnnounce("Run stopped.");
  };

  const vote = (c: ArenaChoice) => {
    if (phase !== "voting") return;
    setChoice(c);
    setPhase("revealed");
    setVotes((v) => v + 1);
    setLbUpdated(true);
    setStandings((prev) => {
      const next = { ...prev };
      const bump = (m: ArenaModel, key: keyof Standing) => {
        const cur = next[m.id] ?? { wins: 0, ties: 0, losses: 0 };
        next[m.id] = { ...cur, [key]: cur[key] + 1 };
      };
      if (c === "a") { bump(pair[0], "wins"); bump(pair[1], "losses"); }
      else if (c === "b") { bump(pair[1], "wins"); bump(pair[0], "losses"); }
      else if (c === "tie") { bump(pair[0], "ties"); bump(pair[1], "ties"); }
      else { bump(pair[0], "losses"); bump(pair[1], "losses"); }
      return next;
    });
    const winner = c === "a" ? pair[0] : c === "b" ? pair[1] : null;
    onVote?.({
      round, prompt, models: pair, choice: c, winner,
      metrics: sides.map((s) => ({ ttftMs: s.ttftMs ?? 0, tokensPerSecond: s.speed, totalMs: s.totalMs, outputTokens: s.outputTokens, costUsd: s.cost })) as [never, never],
    });
    setAnnounce(winner
      ? `You picked ${winner.name}. Model A was ${pair[0].name} and model B was ${pair[1].name}. Leaderboard updated.`
      : `Vote recorded. Model A was ${pair[0].name} and model B was ${pair[1].name}. Leaderboard updated.`);
  };

  const nextRound = () => {
    const nextPairIdx = pairIdx + 1;
    const nextPromptIdx = (promptIdx + 1) % prompts.length;
    setPairIdx(nextPairIdx);
    setPromptIdx(nextPromptIdx);
    setRound((r) => r + 1);
    const p = prompts[nextPromptIdx]!;
    setPrompt(p.text);
    const nextPair: [ArenaModel, ArenaModel] = [
      contestants[(PAIRS[nextPairIdx % PAIRS.length]?.[0] ?? 0) % contestants.length]!,
      contestants[(PAIRS[nextPairIdx % PAIRS.length]?.[1] ?? 1) % contestants.length]!,
    ];
    startRound(nextPair, p.text, p.id);
  };

  const runCurrent = () => {
    const match = prompts.find((p) => p.text === prompt);
    startRound(pair, prompt, match?.id ?? prompts[promptIdx]?.id ?? "sql");
  };

  return {
    rootRef, round, pair, prompt, setPrompt, promptIdx, setPromptIdx, prompts, contestants,
    blind, setBlind, sides, phase, choice, standings, setStandings, votes, setVotes,
    lbOpen, setLbOpen, lbUpdated, setLbUpdated, tab, setTab, now, announce, setAnnounce,
    revealed, reduced, startRound, stop, vote, nextRound, runCurrent, runSide, setPhase,
  };
}
