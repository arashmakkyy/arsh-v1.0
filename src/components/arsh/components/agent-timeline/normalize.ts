import type { ReactNode } from "react";
import { finiteNumber } from "./format";
import { buildHandoffs } from "./handoffs";
import { resolveAgentColor, resolveTool } from "./marks";
import type {
  AgentTimelineAgent,
  AgentTimelineHandoff,
  AgentTimelineSpan,
  AgentTimelineSpanKind,
  AgentTimelineSpanStatus,
} from "./types";

export interface NormalizedAgent {
  id: string;
  index: number;
  name: string;
  model?: string;
  role?: string;
  color: string;
  mark?: ReactNode;
  price: number;
}

export interface NormalizedSpan {
  id: string;
  index: number;
  rowIndex: number;
  agentId: string;
  kind: AgentTimelineSpanKind;
  start: number;
  /** Resolved end. Open spans stay Infinity while live and settle to the run duration otherwise. */
  end: number;
  open: boolean;
  label: string;
  detail?: string;
  toolName?: string;
  toolMark: ReactNode;
  tokens: number;
  cost: number;
  status: AgentTimelineSpanStatus;
  retry: boolean;
  source: AgentTimelineSpan;
}

export interface NormalizedHandoff {
  id: string;
  from: string;
  to: string;
  fromRow: number;
  toRow: number;
  at: number;
  kind: "dispatch" | "result";
  fromTime: number;
  toTime: number;
  dotTime: number;
  dotRow: number;
  fromSpanId?: string;
  toSpanId?: string;
  color: string;
  label?: string;
}

export interface NormalizedRun {
  title?: string;
  agents: NormalizedAgent[];
  spans: NormalizedSpan[];
  spansByRow: NormalizedSpan[][];
  spansById: Map<string, NormalizedSpan>;
  handoffs: NormalizedHandoff[];
  duration: number;
  hasOpenSpans: boolean;
}

export interface NormalizeInput {
  agents: AgentTimelineAgent[];
  spans: AgentTimelineSpan[];
  handoffs?: AgentTimelineHandoff[];
  title?: string;
  duration?: number;
  live: boolean;
}

export function normalizeRun(input: NormalizeInput): NormalizedRun {
  const agents: NormalizedAgent[] = [];
  const rowById = new Map<string, number>();
  for (const agent of input.agents) {
    if (!agent || !agent.id || rowById.has(agent.id)) continue;
    const index = agents.length;
    rowById.set(agent.id, index);
    agents.push({
      id: agent.id,
      index,
      name: agent.name || agent.id,
      model: agent.model,
      role: agent.role,
      color: resolveAgentColor(index, agent.color),
      mark: agent.mark,
      price: Math.max(0, finiteNumber(agent.price, 0)),
    });
  }

  const spansByRow: NormalizedSpan[][] = agents.map(() => []);
  const spans: NormalizedSpan[] = [];
  const spansById = new Map<string, NormalizedSpan>();
  const usedIds = new Set<string>();
  let hasOpenSpans = false;

  input.spans.forEach((raw, index) => {
    const rowIndex = rowById.get(raw.agentId);
    if (rowIndex === undefined) return;
    const agent = agents[rowIndex];
    if (!agent) return;
    const start = Math.max(0, finiteNumber(raw.start, 0));
    const open = raw.end === undefined || !Number.isFinite(raw.end);
    if (open) hasOpenSpans = true;
    const end = open ? Number.POSITIVE_INFINITY : Math.max(start, raw.end as number);
    let id = raw.id && raw.id.length > 0 ? raw.id : `span-${index}`;
    if (usedIds.has(id)) id = `${id}-${index}`;
    usedIds.add(id);
    const tool = resolveTool(raw.tool);
    const tokens = Math.max(0, finiteNumber(raw.tokens, 0));
    const cost =
      raw.cost !== undefined && Number.isFinite(raw.cost)
        ? Math.max(0, raw.cost)
        : (tokens * agent.price) / 1_000_000;
    const span: NormalizedSpan = {
      id,
      index,
      rowIndex,
      agentId: agent.id,
      kind: raw.kind,
      start,
      end,
      open,
      label: raw.label || raw.kind,
      detail: raw.detail,
      toolName: tool.name,
      toolMark: tool.mark,
      tokens,
      cost,
      status: raw.status === "failed" ? "failed" : "ok",
      retry: raw.retry === true,
      source: raw,
    };
    spans.push(span);
    spansById.set(id, span);
    spansByRow[rowIndex]?.push(span);
  });

  for (const row of spansByRow) row.sort((a, b) => a.start - b.start || a.index - b.index);

  let maxSpanTime = 0;
  for (const span of spans) {
    maxSpanTime = Math.max(maxSpanTime, span.open ? span.start : span.end);
  }
  const handoffsInput = input.handoffs ?? [];
  let maxHandoffTime = 0;
  for (const handoff of handoffsInput) {
    maxHandoffTime = Math.max(maxHandoffTime, finiteNumber(handoff.at, 0));
  }
  const duration = Math.max(
    finiteNumber(input.duration, 0),
    maxSpanTime,
    maxHandoffTime,
    0.1,
  );

  if (!input.live) {
    for (const span of spans) {
      if (span.open) span.end = Math.max(duration, span.start);
    }
  }

  const handoffs = buildHandoffs(handoffsInput, { agents, spansByRow, rowById });

  return {
    title: input.title,
    agents,
    spans,
    spansByRow,
    spansById,
    handoffs,
    duration,
    hasOpenSpans,
  };
}
