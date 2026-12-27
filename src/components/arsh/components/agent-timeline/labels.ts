import type { AgentTimelineSpanKind } from "./types";

export interface AgentTimelineLabels {
  defaultTitle: string;
  legend: { thinking: string; tool: string; waiting: string; handoff: string; failed: string };
  legendLabel: string;
  kind: Record<AgentTimelineSpanKind, string>;
  status: { playing: string; paused: string; ready: string; live: string };
  agents: (count: number) => string;
  working: (count: number) => string;
  faster: (multiplier: string) => string;
  tokens: (formatted: string) => string;
  tokensUnit: string;
  finishedPrefix: string;
  separator: string;
  scrubber: string;
  scrubberValue: (current: string, total: string) => string;
  play: string;
  pause: string;
  replay: string;
  restart: string;
  speed: string;
  speedValue: (value: number) => string;
  failed: string;
  retryNote: string;
  failedWithDetail: (detail: string) => string;
  retried: (label: string) => string;
  handoffsDuring: (count: number) => string;
  now: string;
  range: (start: string, end: string) => string;
  card: {
    from: (agent: string) => string;
    to: (agent: string) => string;
  };
  spanName: (input: {
    agent: string;
    kind: string;
    tool?: string;
    failed: boolean;
    retry: boolean;
    label: string;
    range: string;
    tokens?: string;
  }) => string;
  rowName: (agent: string, role?: string) => string;
  announcement: {
    playing: (speed: string) => string;
    paused: (current: string) => string;
    finished: (summary: string) => string;
    liveEnded: (summary: string) => string;
  };
}

export const DEFAULT_LABELS: AgentTimelineLabels = {
  defaultTitle: "Agent run",
  legend: {
    thinking: "Thinking",
    tool: "Tool call",
    waiting: "Waiting",
    handoff: "Handoff",
    failed: "Failed",
  },
  legendLabel: "Legend",
  kind: { thinking: "Thinking", tool: "Tool call", waiting: "Waiting" },
  status: { playing: "Running", paused: "Paused", ready: "Ready", live: "Live" },
  agents: (count) => `${count} ${count === 1 ? "agent" : "agents"}`,
  working: (count) => `${count} agents working`,
  faster: (multiplier) => `${multiplier} faster than sequential`,
  tokens: (formatted) => `${formatted} tokens`,
  tokensUnit: "tokens",
  finishedPrefix: "Finished: ",
  separator: "·",
  scrubber: "Run time",
  scrubberValue: (current, total) => `${current} of ${total}`,
  play: "Play",
  pause: "Pause",
  replay: "Replay",
  restart: "Restart",
  speed: "Playback speed",
  speedValue: (value) => `${Number.isInteger(value) ? value : Number(value.toFixed(2))}x`,
  failed: "Failed",
  retryNote: "Succeeded on the second attempt",
  failedWithDetail: (detail) => `Failed: ${detail}`,
  retried: (label) => `Retried: ${label}`,
  handoffsDuring: (count) => `${count} handoffs during this span`,
  now: "now",
  range: (start, end) => `${start} to ${end}`,
  card: {
    from: (agent) => `From ${agent}`,
    to: (agent) => `To ${agent}`,
  },
  spanName: ({ agent, kind, tool, failed, retry, label, range, tokens }) => {
    const head = [agent, kind, tool].filter(Boolean).join(", ");
    const title = retry ? `Retried: ${label}` : label;
    return [
      failed ? `${head}, failed: ${title}` : `${head}: ${title}`,
      range,
      tokens ? `${tokens} tokens` : "",
    ]
      .filter(Boolean)
      .join(", ");
  },
  rowName: (agent, role) => (role ? `${agent}, ${role}` : agent),
  announcement: {
    playing: (speed) => `Replaying at ${speed}`,
    paused: (current) => `Paused at ${current}`,
    finished: (summary) => `Run finished: ${summary}`,
    liveEnded: (summary) => `Live run ended: ${summary}`,
  },
};

function mergeGroup<T extends object>(base: T, given?: Partial<T>): T {
  if (!given) return base;
  const clean = Object.fromEntries(
    Object.entries(given).filter(([, value]) => value !== undefined),
  );
  return { ...base, ...clean };
}

export function mergeLabels(given?: Partial<AgentTimelineLabels>): AgentTimelineLabels {
  if (!given) return DEFAULT_LABELS;
  return {
    ...mergeGroup(DEFAULT_LABELS, given),
    legend: mergeGroup(DEFAULT_LABELS.legend, given.legend),
    kind: mergeGroup(DEFAULT_LABELS.kind, given.kind),
    status: mergeGroup(DEFAULT_LABELS.status, given.status),
    card: mergeGroup(DEFAULT_LABELS.card, given.card),
    announcement: mergeGroup(DEFAULT_LABELS.announcement, given.announcement),
  };
}
