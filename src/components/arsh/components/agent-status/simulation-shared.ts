import type { ReactNode } from "react";
import type { AgentIcon, AgentStepStatus, AgentStatusState } from "./types";

export interface StepApproval {
  request: string;
  waiting: string;
  denied: string;
}

export interface StepFailure {
  at: number;
  summary: string;
  step: string;
}

export interface SimulationStepSpec {
  id: string;
  icon: AgentIcon;
  active: string;
  done: string;
  ms: number;
  count?: number;
  approval?: StepApproval;
  failOnce?: StepFailure;
}

export interface SimulationAgent {
  name: string;
  mark?: ReactNode;
}

export interface SimulationScenario {
  id: string;
  name: string;
  agent: SimulationAgent;
  steps: SimulationStepSpec[];
  detail: string;
  deniedDetail?: string;
}

export interface StepResult {
  status: AgentStepStatus;
  label: string;
  startedAt?: number;
  durationMs?: number;
}

export interface RunState {
  scenario: SimulationScenario;
  status: AgentStatusState;
  index: number;
  progress: number;
  results: StepResult[];
  startedAt?: number;
  endedAt?: number;
  notice?: string;
  detail?: string;
}

export function createRunState(scenario: SimulationScenario): RunState {
  return {
    scenario,
    status: "idle",
    index: 0,
    progress: 0,
    results: scenario.steps.map(step => ({ status: "pending", label: step.active })),
  };
}

export function patchResult(
  results: StepResult[],
  index: number,
  patch: Partial<StepResult>,
): StepResult[] {
  return results.map((result, at) => (at === index ? { ...result, ...patch } : result));
}
