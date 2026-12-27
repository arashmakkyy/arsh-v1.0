"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { resolveLabels } from "./labels";
import { CODING_SCENARIO } from "./simulation-coding";
import { createRunEngine, type RunEngine } from "./simulation-engine";
import { RESEARCH_SCENARIO } from "./simulation-research";
import { createRunState, type RunState } from "./simulation-shared";
import type {
  AgentActivity,
  AgentRunScenarioId,
  AgentRunSimulation,
  AgentRunSimulationOptions,
  AgentStep,
} from "./types";

const SCENARIOS = {
  coding: CODING_SCENARIO,
  research: RESEARCH_SCENARIO,
} as const;

const DEFAULT_START_DELAY = 900;
const REPLAY_DELAY = 500;

export function useAgentRunSimulation({
  scenarioId = "coding",
  startDelay = DEFAULT_START_DELAY,
  labels: labelsProp,
}: AgentRunSimulationOptions = {}): AgentRunSimulation {
  const labels = useMemo(() => resolveLabels(labelsProp), [labelsProp]);
  const labelsRef = useRef(labels);
  labelsRef.current = labels;
  const [state, setState] = useState<RunState>(() => createRunState(SCENARIOS[scenarioId]));
  const engineRef = useRef<RunEngine | null>(null);
  const loadedRef = useRef<{ scenarioId?: AgentRunScenarioId; startDelay: number } | null>(null);

  useEffect(() => {
    const scenario = SCENARIOS[scenarioId];
    const engine = createRunEngine(scenario, setState, () => labelsRef.current);
    engineRef.current = engine;
    engine.load(scenario, startDelay);
    loadedRef.current = { scenarioId, startDelay };
    return () => {
      engine.dispose();
      engineRef.current = null;
    };
    // The engine lives for the lifetime of the hook; scenario changes load below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const loaded = loadedRef.current;
    if (loaded && loaded.scenarioId === scenarioId && loaded.startDelay === startDelay) return;
    engineRef.current?.load(SCENARIOS[scenarioId], startDelay);
    loadedRef.current = { scenarioId, startDelay };
  }, [scenarioId, startDelay]);

  const replay = useCallback(() => {
    engineRef.current?.load(SCENARIOS[scenarioId], REPLAY_DELAY);
  }, [scenarioId]);

  const onPause = useCallback(() => engineRef.current?.pause(), []);
  const onResume = useCallback(() => engineRef.current?.resume(), []);
  const onStop = useCallback(() => engineRef.current?.stop(), []);
  const onApprove = useCallback(() => engineRef.current?.approve(), []);
  const onDeny = useCallback(() => engineRef.current?.deny(), []);
  const onRetry = useCallback(() => engineRef.current?.retry(), []);
  const onOpenRun = useCallback(() => {
    engineRef.current?.note(labelsRef.current.openRunNotice);
  }, []);

  const step = state.scenario.steps[state.index];
  let activity: AgentActivity | undefined;
  if (step) {
    if (state.status === "working" || state.status === "paused") {
      activity = {
        label: step.active,
        icon: step.icon,
        progress: step.count ? { value: state.progress, total: step.count } : undefined,
      };
    } else if (state.status === "needs-input" && step.approval) {
      activity = { label: step.approval.request, icon: step.icon };
    } else if (state.status === "failed" && step.failOnce) {
      activity = { label: step.failOnce.summary, icon: step.icon };
    }
  } else if (state.status === "done") {
    activity = { label: state.detail ?? state.scenario.detail };
  }

  const steps: AgentStep[] = state.scenario.steps.map((spec, index) => {
    const result = state.results[index] ?? { status: "pending" as const, label: spec.active };
    return { id: spec.id, icon: spec.icon, ...result };
  });

  return {
    status: state.status,
    activity,
    steps,
    startedAt: state.startedAt,
    endedAt: state.endedAt,
    agent: state.scenario.agent,
    notice: state.notice,
    labels,
    onPause,
    onResume,
    onStop,
    onApprove,
    onDeny,
    onRetry,
    onOpenRun,
    replay,
  };
}
