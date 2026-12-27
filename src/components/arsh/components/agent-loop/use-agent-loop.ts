"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { RefObject } from "react";
import { useInView } from "motion/react";
import type {
  AgentLoopIteration,
  AgentLoopStation,
  AgentLoopStatus,
} from "./agent-loop-types";
import { AgentLoopPlayback, type PlaybackConfig } from "./agent-loop-playback";
import { INITIAL_SNAPSHOT, type RunSnapshot } from "./engine";
import type { AgentLoopGeometry } from "./geometry";
import {
  buildTimeline,
  iterationsSignature,
  LOOP_REPLAY_DELAY,
  type AgentLoopTimeline,
} from "./timeline";

export interface UseAgentLoopOptions {
  rootRef: RefObject<HTMLElement | null>;
  geometry: AgentLoopGeometry;
  iterations: AgentLoopIteration[];
  summary: string;
  autoPlay: boolean;
  loop: boolean;
  speed?: number;
  defaultSpeed: number;
  reduced: boolean;
  reducedReady: boolean;
  onSpeedChange?: (speed: number) => void;
  onStationChange?: (station: AgentLoopStation, iteration: number) => void;
  onDone?: () => void;
}

export interface AgentLoopController {
  timeline: AgentLoopTimeline;
  snapshot: RunSnapshot;
  phase: AgentLoopStatus;
  speed: number;
  restartFocusSignal: number;
  togglePlay: () => void;
  step: () => void;
  restart: () => void;
  changeSpeed: (value: number) => void;
}

export function useAgentLoop(options: UseAgentLoopOptions): AgentLoopController {
  const {
    rootRef,
    geometry,
    iterations,
    summary,
    autoPlay,
    loop,
    speed: controlledSpeed,
    defaultSpeed,
    reduced,
    reducedReady,
    onSpeedChange,
    onStationChange,
    onDone,
  } = options;
  const signature = useMemo(() => iterationsSignature(iterations), [iterations]);
  const timeline = useMemo(() => buildTimeline(iterations), [signature]);
  const [localSpeed, setLocalSpeed] = useState(defaultSpeed);
  const speed = controlledSpeed ?? localSpeed;
  const [snapshot, setSnapshot] = useState<RunSnapshot>(INITIAL_SNAPSHOT);
  const [phaseState, setPhaseState] = useState<AgentLoopStatus>("ready");
  const [restartFocusSignal, setRestartFocusSignal] = useState(0);
  const phase: AgentLoopStatus = speed <= 0 && phaseState === "running" ? "paused" : phaseState;
  const inView = useInView(rootRef, { amount: 0.5, once: true });

  const configRef = useRef<PlaybackConfig>({
    timeline,
    iterations,
    geometry,
    reduced,
    summary,
    speed,
    onStationChange,
    onDone,
  });
  configRef.current = {
    timeline,
    iterations,
    geometry,
    reduced,
    summary,
    speed,
    onStationChange,
    onDone,
  };

  const playbackRef = useRef<AgentLoopPlayback | null>(null);
  if (!playbackRef.current) {
    playbackRef.current = new AgentLoopPlayback({
      getRoot: () => rootRef.current,
      getConfig: () => configRef.current,
      onSnapshot: setSnapshot,
      onPhase: setPhaseState,
      onRestartFocus: () => setRestartFocusSignal((value) => value + 1),
    });
  }
  const playback = playbackRef.current;
  const signatureRef = useRef(signature);

  useLayoutEffect(() => {
    if (signatureRef.current === signature) return;
    signatureRef.current = signature;
    playback.autoStarted = false;
    playback.resetRun(false);
  }, [signature, playback]);

  useLayoutEffect(() => {
    playback.render();
  });

  useEffect(() => {
    playback.syncSpeed(speed);
  }, [speed, playback]);

  useEffect(() => {
    if (!reducedReady || !autoPlay || !reduced || timeline.beats.length === 0) return;
    if (playback.autoStarted) return;
    playback.autoStarted = true;
    playback.openFinal();
  }, [reducedReady, reduced, autoPlay, timeline, playback]);

  useEffect(() => {
    if (!reducedReady || !autoPlay || reduced || !inView || timeline.beats.length === 0) return;
    if (playback.autoStarted) return;
    playback.begin("play");
    return () => playback.cancelAutoplayStart();
  }, [reducedReady, reduced, autoPlay, inView, timeline, playback]);

  useEffect(() => {
    if (phaseState !== "done" || !loop || !timeline.finalPass || reduced) return;
    playback.scheduleLoop(LOOP_REPLAY_DELAY);
    return () => playback.clearLoop();
  }, [phaseState, loop, timeline, reduced, playback]);

  useEffect(() => () => playback.dispose(), [playback]);

  function changeSpeed(value: number) {
    if (controlledSpeed === undefined) setLocalSpeed(value);
    onSpeedChange?.(value);
  }

  return {
    timeline,
    snapshot,
    phase,
    speed,
    restartFocusSignal,
    togglePlay: () => playback.togglePlay(),
    step: () => playback.step(),
    restart: () => playback.restart(),
    changeSpeed,
  };
}
