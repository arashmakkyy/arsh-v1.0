import type { AgentTimelineAgent, AgentTimelineHandoff, AgentTimelineSpan } from "./types";

/** Stable content signature so inline array props do not restart playback on every render. */
export function buildDataKey(input: {
  agents: AgentTimelineAgent[];
  spans: AgentTimelineSpan[];
  handoffs?: AgentTimelineHandoff[];
  duration?: number;
  startedAt?: number;
}): string {
  return JSON.stringify([
    input.duration ?? null,
    input.startedAt ?? null,
    input.agents.map((agent) => [
      agent.id,
      agent.name,
      agent.model ?? "",
      agent.role ?? "",
      agent.color ?? "",
      agent.price ?? null,
    ]),
    input.spans.map((span) => [
      span.id ?? "",
      span.agentId,
      span.kind,
      span.start,
      span.end ?? null,
      span.label,
      span.detail ?? "",
      typeof span.tool === "string" ? span.tool : (span.tool?.name ?? ""),
      span.tokens ?? null,
      span.cost ?? null,
      span.status ?? "",
      span.retry === true,
    ]),
    (input.handoffs ?? []).map((handoff) => [handoff.from, handoff.to, handoff.at, handoff.label ?? ""]),
  ]);
}
