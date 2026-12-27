import type {
  AgentLoopIteration,
  AgentLoopStation,
  AgentLoopStatus,
} from "./agent-loop-types";
import type { AgentLoopTimeline, TimelineBeat } from "./timeline";

export const DEFAULT_STATION_LABELS: Record<AgentLoopStation, string> = {
  gather: "Gather context",
  act: "Take action",
  verify: "Verify",
};

export const DEFAULT_LABELS = {
  status: {
    ready: "Ready",
    running: "Running",
    paused: "Paused",
    done: "Done",
    stopped: "Stopped",
  } satisfies Record<AgentLoopStatus, string>,
  context: "Context",
  tokens: "tokens",
  contextList: "Context gathered",
  loop: (current: number, total: number) => `Loop ${current} of ${total}`,
  verifyPending: "Verify",
  checkPassed: "Check passed",
  retry: "Retry",
  failedPrefix: "failed: ",
  stoppedSummary: "Stopped: the last check did not pass.",
  summaryCount: (loops: number, calls: number) =>
    `${loops} ${loops === 1 ? "loop" : "loops"}, ${calls} ${calls === 1 ? "tool call" : "tool calls"}`,
  controls: {
    playback: "Playback",
    play: "Play",
    pause: "Pause",
    step: "Next step",
    restart: "Restart",
    speed: "Speed",
  },
  tooltips: {
    play: "Play the loop",
    pause: "Pause the loop",
    step: "Play to the next beat",
    restart: "Start over from ready",
    speed: (value: string) => `${value} speed`,
  },
  pausedAnnouncement: "Paused",
  gatherAnnouncement: (label: string, tokens: number) =>
    `${label} added to context, ${formatTokens(tokens)} tokens`,
  callReturned: (tool: string, result: string) => `${tool} returned: ${result}`,
  callFailed: (tool: string, result: string) => `${tool} failed: ${result}`,
  verifyPassed: (note: string) => `Check passed: ${note}`,
  verifyFailed: (note: string) => `Retry: ${note}`,
};

export function formatTokens(value: number): string {
  const rounded = Math.round(Number.isFinite(value) ? value : 0);
  return String(rounded).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

export function mergeStationLabels(
  overrides?: Partial<Record<AgentLoopStation, string>>,
): Record<AgentLoopStation, string> {
  return {
    gather: overrides?.gather ?? DEFAULT_STATION_LABELS.gather,
    act: overrides?.act ?? DEFAULT_STATION_LABELS.act,
    verify: overrides?.verify ?? DEFAULT_STATION_LABELS.verify,
  };
}

export function resolveSummary(
  iterations: AgentLoopIteration[],
  timeline: AgentLoopTimeline,
  summary: string | undefined,
  sampleSummary: string,
  isSample: boolean,
): string {
  if (summary !== undefined) return summary;
  if (iterations.length === 0) return "";
  if (!timeline.finalPass) return DEFAULT_LABELS.stoppedSummary;
  if (isSample) return sampleSummary;
  return DEFAULT_LABELS.summaryCount(timeline.loopCount, timeline.callCount);
}

export function announceBeat(
  beat: TimelineBeat | undefined,
  iterations: AgentLoopIteration[],
  summary: string,
): string {
  if (!beat) return "";
  if (beat.kind === "end") return summary;
  const iteration = iterations[beat.iteration];
  if (!iteration) return "";
  if (beat.kind === "gather") {
    return DEFAULT_LABELS.gatherAnnouncement(iteration.gather.label, iteration.gather.tokens);
  }
  if (beat.kind === "call") {
    const call = iteration.calls[beat.callIndex];
    if (!call) return "";
    return beat.failed
      ? DEFAULT_LABELS.callFailed(call.tool, call.result)
      : DEFAULT_LABELS.callReturned(call.tool, call.result);
  }
  return iteration.verify.passed
    ? DEFAULT_LABELS.verifyPassed(iteration.verify.note)
    : DEFAULT_LABELS.verifyFailed(iteration.verify.note);
}
