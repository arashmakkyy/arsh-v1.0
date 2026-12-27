import { Hand, Pause } from "lucide-react";
import type {
  AgentActivity,
  AgentStatusLabels,
  AgentStatusState,
  AgentStep,
  StatusDisplay,
} from "./types";

export function toMs(value?: number | Date): number | undefined {
  if (value === undefined) return undefined;
  const ms = value instanceof Date ? value.getTime() : value;
  return Number.isFinite(ms) ? ms : undefined;
}

export function formatClockDefault(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;
  const pad = (value: number) => String(value).padStart(2, "0");
  return hours ? `${hours}:${pad(minutes)}:${pad(seconds)}` : `${minutes}:${pad(seconds)}`;
}

export function formatDurationDefault(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;
  if (hours) return `${hours}h ${minutes}m`;
  return minutes ? `${minutes}m ${seconds}s` : `${seconds}s`;
}

export function formatSpokenDurationDefault(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const minutes = Math.floor(total / 60);
  const seconds = total % 60;
  const plural = (value: number, word: string) => `${value} ${word}${value === 1 ? "" : "s"}`;
  return minutes
    ? `${plural(minutes, "minute")} ${plural(seconds, "second")}`
    : plural(seconds, "second");
}

export function formatStepTimeDefault(
  ms: number,
  live: boolean,
  formatDuration: (value: number) => string = formatDurationDefault,
): string {
  const value = Math.max(0, ms);
  if (live) return `${Math.floor(value / 1000)}s`;
  if (value < 10000) return `${(Math.floor(value / 100) / 10).toFixed(1)}s`;
  return formatDuration(value);
}

export const DEFAULT_LABELS: AgentStatusLabels = {
  defaultAgentName: "Agent",
  ready: "Ready",
  working: "Working",
  needsInput: "Needs your input",
  paused: "Paused",
  runFailed: "Run failed",
  done: "Done in {duration}",
  stopped: "Stopped after {duration}",
  panelRegion: "{agent} run details",
  stepProgress: "Step {current} of {total}",
  stepsProgress: "{finished} of {total} steps",
  progressAriaLabel: "Run progress",
  progressAriaValue: "{finished} of {total} steps finished",
  progressCount: "{value} of {total}",
  emptyIdle: "No run yet. Steps show here while {agent} works.",
  emptyLive: "Steps show here as {agent} works.",
  elapsed: "{duration} elapsed",
  liveDone: "done in {duration}",
  liveStopped: "stopped after {duration}",
  pause: "Pause",
  resume: "Resume",
  stop: "Stop",
  deny: "Deny",
  approve: "Approve",
  retry: "Retry",
  openRun: "Open run",
  opened: "Opened",
  pausedNotice: "Paused. The simulated run waits where it stopped.",
  resumedNotice: "Resumed.",
  stoppedNotice: "Run stopped. Nothing else runs in this simulation.",
  approvedNotice: "Approved. The push is simulated in this preview.",
  deniedNotice: "Denied. Nothing was pushed.",
  retryNotice: "Retrying the sources that timed out.",
  openRunNotice: "Opening the run log is simulated in this preview.",
  stoppedStep: "Stopped by you",
  formatClock: formatClockDefault,
  formatDuration: formatDurationDefault,
  formatSpokenDuration: formatSpokenDurationDefault,
  formatStepTime: formatStepTimeDefault,
};

export function resolveLabels(labels?: Partial<AgentStatusLabels>): AgentStatusLabels {
  if (!labels) return DEFAULT_LABELS;
  const defined = Object.fromEntries(
    Object.entries(labels).filter(([, value]) => value !== undefined),
  ) as Partial<AgentStatusLabels>;
  const resolved: AgentStatusLabels = { ...DEFAULT_LABELS, ...defined };
  if (defined.formatDuration && !defined.formatStepTime) {
    resolved.formatStepTime = (ms, live) => formatStepTimeDefault(ms, live, resolved.formatDuration);
  }
  return resolved;
}

export function fillTemplate(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in values ? String(values[key]) : match,
  );
}

export function statusDisplay(
  status: AgentStatusState,
  activity: AgentActivity | undefined,
  elapsedMs: number | undefined,
  labels: AgentStatusLabels,
): StatusDisplay {
  const label = activity?.label.trim();
  switch (status) {
    case "idle":
      return { key: "idle", text: labels.ready, tone: "quiet" };
    case "working":
      return {
        key: `working:${label ?? ""}`,
        text: label || labels.working,
        tone: "live",
        icon: activity?.icon,
        progress: activity?.progress,
      };
    case "needs-input":
      return {
        key: `input:${label ?? ""}`,
        text: label || labels.needsInput,
        tone: "plain",
        icon: activity?.icon ?? Hand,
      };
    case "paused":
      return { key: "paused", text: labels.paused, tone: "quiet", icon: Pause };
    case "done": {
      const duration = labels.formatDuration(elapsedMs ?? 0);
      const text = fillTemplate(labels.done, { duration }) + (label ? ` · ${label}` : "");
      return { key: `done:${label ?? ""}`, text, tone: "plain" };
    }
    case "failed":
      return { key: `failed:${label ?? ""}`, text: label || labels.runFailed, tone: "plain" };
    case "stopped":
      return {
        key: "stopped",
        text: fillTemplate(labels.stopped, { duration: labels.formatDuration(elapsedMs ?? 0) }),
        tone: "quiet",
      };
  }
}

export function countProgress(
  progress: { value: number; total: number } | undefined,
  labels: AgentStatusLabels,
): string | undefined {
  if (!progress) return undefined;
  return fillTemplate(labels.progressCount, { value: progress.value, total: progress.total });
}

export function pillAriaLabel(input: {
  agentName: string;
  status: AgentStatusState;
  activity?: AgentActivity;
  elapsedMs?: number;
  timerVisible: boolean;
  labels: AgentStatusLabels;
}): string {
  const { agentName, status, activity, elapsedMs, timerVisible, labels } = input;
  const view = statusDisplay(status, activity, elapsedMs, labels);
  const count = countProgress(view.progress, labels);
  let text = `${agentName}: ${view.text}`;
  if (count) text += ` ${count}`;
  if (timerVisible && elapsedMs !== undefined) {
    const duration = labels.formatClock(elapsedMs);
    text += `, ${fillTemplate(labels.elapsed, { duration })}`;
  }
  return text;
}

export function announcementText(input: {
  agentName: string;
  status: AgentStatusState;
  activity?: AgentActivity;
  elapsedMs?: number;
  notice?: string;
  labels: AgentStatusLabels;
}): string {
  const { agentName, status, activity, elapsedMs, notice, labels } = input;
  const label = activity?.label.trim();
  let body: string;
  if (status === "done") {
    const duration = labels.formatSpokenDuration(elapsedMs ?? 0);
    body = fillTemplate(labels.liveDone, { duration }) + (label ? `, ${label}` : "");
  } else if (status === "stopped") {
    const duration = labels.formatSpokenDuration(elapsedMs ?? 0);
    body = fillTemplate(labels.liveStopped, { duration });
  } else {
    body = statusDisplay(status, activity, elapsedMs, labels).text;
  }
  const sentence = `${agentName}: ${body}`;
  return notice?.trim() ? `${sentence}. ${notice.trim()}` : sentence;
}

export function finishedStepCount(steps: AgentStep[]): number {
  return steps.filter(step => step.status === "done" || step.status === "skipped").length;
}

export function panelProgressText(steps: AgentStep[], labels: AgentStatusLabels): string {
  if (steps.length === 0) return "";
  const current = steps.findIndex(
    step => step.status === "active" || step.status === "waiting" || step.status === "failed",
  );
  if (current >= 0) {
    return fillTemplate(labels.stepProgress, { current: current + 1, total: steps.length });
  }
  return fillTemplate(labels.stepsProgress, {
    finished: finishedStepCount(steps),
    total: steps.length,
  });
}

export function emptyStepsText(
  status: AgentStatusState,
  agentName: string,
  labels: AgentStatusLabels,
): string {
  return fillTemplate(status === "idle" ? labels.emptyIdle : labels.emptyLive, { agent: agentName });
}
