"use client";

import { useReducedMotion } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { fill, ordinal, planRecorded, planSimulation, statsFor, trim } from "./engine";
import type { Phase } from "./parts";
import { DEFAULT_LABELS, sampleTokens, type SpeculativeDecodingProps } from "./types";

export function useRun(props: SpeculativeDecodingProps) {
  const {
    tokens = sampleTokens,
    rounds: recorded,
    autoplay = true,
    seed = 12,
    draftCost = 0.1,
    passDuration = 640,
    title = "Speculative decoding",
    draftLabel = "Draft model",
    draftDetail = "Small, fast",
    targetLabel = "Target model",
    targetDetail = "Large",
    status = "ready",
    error,
    onRetry,
    onComplete,
  } = props;
  const labels = { ...DEFAULT_LABELS, ...props.labels };
  const reduced = useReducedMotion() ?? false;
  const [innerLength, setInnerLength] = useState(props.defaultDraftLength ?? 4);
  const draftLength = props.draftLength ?? innerLength;
  const [innerCompare, setInnerCompare] = useState(props.defaultCompare ?? false);
  const compare = props.compare ?? innerCompare;
  const [elapsed, setElapsed] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const rootRef = useRef<HTMLDivElement>(null);
  const completedRef = useRef(-1);
  const runRef = useRef(0);

  const planKey = JSON.stringify([tokens, recorded, draftLength, seed]);
  const plan = useMemo(
    () =>
      recorded
        ? planRecorded(recorded)
        : planSimulation(tokens, draftLength, seed),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [planKey],
  );
  const timings = plan.rounds.map((round) => {
    const draft = Math.max(180, round.draft.length * draftCost * passDuration);
    return { draft, verify: passDuration, land: 240, total: draft + passDuration + 240 };
  });
  const totalMs = timings.reduce((sum, t) => sum + t.total, 0);
  const targetTotalMs = plan.answer.length * passDuration;
  const clockEnd = compare ? Math.max(totalMs, targetTotalMs) : totalMs;
  const done = elapsed >= totalMs && totalMs > 0;
  const targetDone = elapsed >= targetTotalMs;

  let cursor = 0;
  let roundIndex = plan.rounds.length - 1;
  let phase: Phase = done ? "done" : "idle";
  let progress = 0;
  let completed = 0;
  for (let i = 0; i < plan.rounds.length; i++) {
    const t = timings[i]!;
    if (elapsed >= cursor + t.total) {
      completed = i + 1;
      cursor += t.total;
      continue;
    }
    roundIndex = i;
    const local = elapsed - cursor;
    if (elapsed === 0 && !playing) phase = "idle";
    else if (local < t.draft) { phase = "draft"; progress = local / t.draft; }
    else if (local < t.draft + t.verify) { phase = "verify"; progress = (local - t.draft) / t.verify; }
    else { phase = "land"; progress = (local - t.draft - t.verify) / t.land; }
    break;
  }
  if (done) completed = plan.rounds.length;
  const round = plan.rounds[Math.max(0, roundIndex)] ?? plan.rounds[0]!;
  const landed =
    phase === "land" || done
      ? round.start + round.accepted + 1 + (done ? plan.answer.length : 0)
      : round.start;
  const landedCount = Math.min(plan.answer.length, done ? plan.answer.length : landed);
  const stats = statsFor(plan.rounds, completed, draftCost);
  const targetCount = Math.min(plan.answer.length, Math.floor(elapsed / passDuration));
  const disabled = status !== "ready";

  useEffect(() => {
    if (!playing || disabled) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const delta = Math.min(100, now - last);
      last = now;
      setElapsed((value) => {
        const next = value + delta;
        if (next >= clockEnd) {
          setPlaying(false);
          return clockEnd;
        }
        return next;
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, disabled, clockEnd]);

  useEffect(() => {
    if (!autoplay || reduced || disabled || !rootRef.current) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.intersectionRatio > 0.5)) {
          setPlaying(true);
          observer.disconnect();
        }
      },
      { threshold: [0.55] },
    );
    observer.observe(rootRef.current);
    return () => observer.disconnect();
  }, [autoplay, reduced, disabled]);

  useEffect(() => {
    if (done && completedRef.current !== runRef.current) {
      completedRef.current = runRef.current;
      const final = statsFor(plan.rounds, plan.rounds.length, draftCost);
      onComplete?.(final);
      setAnnouncement(
        fill(labels.finished, {
          tokens: final.tokens,
          passes: final.passes,
          speedup: final.speedup.toFixed(1),
        }),
      );
    }
  }, [done, plan, draftCost, onComplete, labels.finished]);

  const restart = (announce = true) => {
    runRef.current++;
    setElapsed(0);
    setPlaying(true);
    if (announce) setAnnouncement(labels.restarted);
  };
  const togglePlay = () => {
    if (done && (!compare || targetDone)) {
      restart(false);
      setAnnouncement(labels.playing);
      return;
    }
    setPlaying((value) => !value);
    setAnnouncement(playing ? labels.paused : labels.playing);
  };
  const changeLength = (length: number) => {
    if (length === draftLength) return;
    setInnerLength(length);
    props.onDraftLengthChange?.(length);
    const expected = statsFor(
      planSimulation(tokens, length, seed).rounds,
      Number.MAX_SAFE_INTEGER,
      draftCost,
    );
    runRef.current++;
    setElapsed(0);
    setPlaying(true);
    setAnnouncement(
      fill(labels.lengthChanged, {
        length,
        acceptance: Math.round(expected.acceptance * 100),
        speedup: expected.speedup.toFixed(1),
      }),
    );
  };
  const changeCompare = (value: boolean) => {
    setInnerCompare(value);
    props.onCompareChange?.(value);
    setAnnouncement(value ? labels.comparing : labels.notComparing);
    if (value && done && !targetDone) setPlaying(true);
  };

  const statusText =
    status === "loading"
      ? labels.loading
      : status === "error"
        ? (error ?? labels.errorFallback)
        : done
          ? compare && !targetDone
            ? labels.targetWriting
            : fill(labels.doneIn, { passes: plan.rounds.length })
          : phase === "verify" || phase === "land"
            ? fill(labels.checks, { target: targetLabel.split(" ")[0]!, count: round.draft.length })
            : fill(labels.proposes, { draft: draftLabel, count: round.draft.length });
  const lastRound = completed > 0 ? plan.rounds[completed - 1]! : null;
  const summary = lastRound
    ? fill(labels.roundSummary, {
        round: completed,
        draft: lastRound.draft.map(trim).join(", ") || "—",
        verdict:
          lastRound.accepted === lastRound.draft.length
            ? fill(labels.acceptedAll, { accepted: lastRound.accepted, target: trim(lastRound.target) })
            : lastRound.accepted === 0
              ? fill(labels.acceptedNone, { target: trim(lastRound.target) })
              : fill(labels.acceptedSome, {
                  accepted: lastRound.accepted,
                  count: lastRound.draft.length,
                  position: ordinal(lastRound.accepted + 1),
                }),
      })
    : "";
  const passLabel = (count: number) =>
    `${count} ${count === 1 ? labels.pass : labels.passes}`;

  return {
    labels, reduced, draftLength, compare, playing, announcement, rootRef,
    plan, done, targetDone, round, phase, progress, completed, landedCount,
    stats, targetCount, disabled, statusText, summary, passLabel,
    restart, togglePlay, changeLength, changeCompare,
    title, draftLabel, draftDetail, targetLabel, targetDetail, status, error, onRetry,
  };
}
