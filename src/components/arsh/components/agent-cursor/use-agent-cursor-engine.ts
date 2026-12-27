"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { PausableClock } from "./clock";
import { DEFAULT_BLOCKS } from "./defaults";
import { applyEdits, blocksEqual, computePending } from "./helpers";
import type { AgentCursorEngine, EngineOptions } from "./engine-types";
import { liveAnnouncement } from "./labels";
import type { LabelContext } from "./labels";
import { executeRun } from "./run-controller";
import { usePropSync } from "./use-prop-sync";
import { useReviewLoop } from "./use-review-loop";
import type { AgentCursorPhase, AgentEdit, DocBlock, EditStep, StreamingState } from "./types";

export function useAgentCursorEngine(options: EngineOptions): AgentCursorEngine {
  const { blocks: blocksProp, autoPlay, loop, inView, engaged } = options;
  const propDoc = blocksProp ?? DEFAULT_BLOCKS;

  const [phase, setPhase] = useState<AgentCursorPhase>("idle");
  const [doc, setDocState] = useState<DocBlock[]>(propDoc);
  const [loadedEdits, setLoadedEdits] = useState<AgentEdit[]>([]);
  const [editIndex, setEditIndex] = useState(-1);
  const [editStep, setEditStep] = useState<EditStep>("idle");
  const [streaming, setStreaming] = useState<StreamingState | null>(null);
  const [flag, setFlag] = useState<{ blockId: string; find: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [live, setLive] = useState({ seq: 0, text: "" });
  const [epoch, setEpoch] = useState(0);

  const docRef = useRef(doc);
  docRef.current = doc;
  const phaseRef = useRef(phase);
  phaseRef.current = phase;
  const baselineRef = useRef(propDoc);
  const loadedEditsRef = useRef<AgentEdit[]>([]);
  const clockRef = useRef<PausableClock | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const runIdRef = useRef(0);
  const liveSeqRef = useRef(0);
  const autoStartedRef = useRef(false);
  const pausedRef = useRef(!inView);

  const latest = useRef(options);
  latest.current = options;

  const clearTransient = useCallback(() => {
    setEditIndex(-1);
    setEditStep("idle");
    setStreaming(null);
    setFlag(null);
  }, []);

  const announce = useCallback((nextPhase: AgentCursorPhase, ctx: Partial<LabelContext> = {}) => {
    const current = latest.current;
    const text = liveAnnouncement(
      nextPhase,
      { agentName: current.agentName, editCount: loadedEditsRef.current.length, ...ctx },
      current.simulated,
    );
    liveSeqRef.current += 1;
    setLive({ seq: liveSeqRef.current, text });
  }, []);

  useEffect(() => {
    latest.current.onPhaseChange?.(phase);
  }, [phase]);

  useEffect(() => {
    pausedRef.current = !inView;
    if (inView) clockRef.current?.resume();
    else clockRef.current?.pause();
  }, [inView]);

  const startRun = useCallback(
    (keepBaseline = false) => {
      const runId = runIdRef.current + 1;
      runIdRef.current = runId;
      clockRef.current?.cancel();
      abortRef.current?.abort();
      const clock = new PausableClock();
      if (pausedRef.current) clock.pause();
      clockRef.current = clock;
      const controller = new AbortController();
      abortRef.current = controller;

      const current = latest.current;
      const base = keepBaseline ? baselineRef.current : docRef.current;
      baselineRef.current = base;
      if (!blocksEqual(base, docRef.current)) setDocState(base);
      loadedEditsRef.current = [];
      setLoadedEdits([]);
      clearTransient();
      setError(null);
      setPhase("thinking");
      announce("thinking");

      const isStale = () => runIdRef.current !== runId || clock.isCancelled || controller.signal.aborted;
      void executeRun({
        clock,
        controller,
        isStale,
        base,
        options: current,
        loadedEditsRef,
        latest,
        announce,
        clearTransient,
        setters: {
          setPhase,
          setDoc: setDocState,
          setLoadedEdits,
          setEditIndex,
          setEditStep,
          setStreaming,
          setFlag,
          setError,
        },
      });
    },
    [announce, clearTransient],
  );

  const start = useCallback(() => {
    autoStartedRef.current = true;
    startRun(false);
  }, [startRun]);

  const stop = useCallback(() => {
    if (phaseRef.current !== "thinking" && phaseRef.current !== "editing") return;
    runIdRef.current += 1;
    clockRef.current?.cancel();
    abortRef.current?.abort();
    setDocState(baselineRef.current);
    clearTransient();
    setError(null);
    setPhase("stopped");
    announce("stopped");
  }, [announce, clearTransient]);

  const accept = useCallback(() => {
    if (phaseRef.current !== "review") return;
    const finalDoc = applyEdits(baselineRef.current, loadedEditsRef.current);
    setDocState(finalDoc);
    clearTransient();
    setPhase("accepted");
    announce("accepted", { editCount: loadedEditsRef.current.length });
    latest.current.onAccept?.(finalDoc);
  }, [announce, clearTransient]);

  const undo = useCallback(() => {
    if (phaseRef.current !== "review") return;
    const restored = baselineRef.current;
    setDocState(restored);
    clearTransient();
    setPhase("reverted");
    announce("reverted");
    latest.current.onUndo?.(restored);
  }, [announce, clearTransient]);

  const restartLoop = useCallback(() => {
    if (phaseRef.current !== "accepted") return;
    startRun(true);
  }, [startRun]);

  useEffect(() => {
    if (!autoPlay || autoStartedRef.current || !inView || phase !== "idle") return;
    const timer = window.setTimeout(() => {
      if (autoStartedRef.current) return;
      autoStartedRef.current = true;
      startRun(false);
    }, 120);
    return () => window.clearTimeout(timer);
  }, [autoPlay, inView, phase, epoch, startRun]);

  const active = phase === "thinking" || phase === "editing" || phase === "review";

  const resetToIdle = useCallback(() => {
    clearTransient();
    setError(null);
    loadedEditsRef.current = [];
    setLoadedEdits([]);
    setPhase("idle");
  }, [clearTransient]);

  const onExternalChange = useCallback(() => {
    autoStartedRef.current = false;
    setEpoch((value) => value + 1);
  }, []);

  usePropSync({
    propDoc,
    active,
    phase,
    docRef,
    baselineRef,
    setDoc: setDocState,
    resetToIdle,
    onExternalChange,
  });

  useReviewLoop({
    enabled: loop && !options.reduced,
    phase,
    engaged,
    inView,
    speed: options.speed,
    onAutoAccept: accept,
    onRestart: restartLoop,
  });

  const pending = useMemo(
    () => computePending(loadedEdits, editIndex, editStep, phase, flag),
    [loadedEdits, editIndex, editStep, phase, flag],
  );

  return {
    phase,
    doc,
    edits: loadedEdits,
    editIndex,
    editStep,
    streaming,
    pending,
    error,
    live,
    start,
    stop,
    accept,
    undo,
  };
}
