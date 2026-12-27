import type { CSSProperties, ReactNode } from "react";
import type { AgentTimelineLabels } from "./labels";

export type AgentTimelineSpanKind = "thinking" | "tool" | "waiting";
export type AgentTimelineSpanStatus = "ok" | "failed";

export interface AgentTimelineTool {
  name: string;
  mark?: ReactNode;
}

export interface AgentTimelineAgent {
  id: string;
  name: string;
  model?: string;
  role?: string;
  /** Any CSS color. Defaults to neutral for the orchestrator and --series-1..4 for subagents. */
  color?: string;
  /** Small mark shown beside the model. Inferred from the model name for Claude, GPT and Gemini. */
  mark?: ReactNode;
  /** Blended USD price per million tokens, used when a span has no explicit cost. */
  price?: number;
}

export interface AgentTimelineSpan {
  id?: string;
  agentId: string;
  kind: AgentTimelineSpanKind;
  /** Seconds from the start of the run. */
  start: number;
  /** Seconds from the start of the run. Leave out while a span is open in a live run. */
  end?: number;
  label: string;
  detail?: string;
  tool?: string | AgentTimelineTool;
  tokens?: number;
  cost?: number;
  status?: AgentTimelineSpanStatus;
  retry?: boolean;
}

export interface AgentTimelineHandoff {
  from: string;
  to: string;
  /** Seconds from the start of the run. */
  at: number;
  label?: string;
}

export interface AgentTimelineRun {
  title?: string;
  agents: AgentTimelineAgent[];
  spans: AgentTimelineSpan[];
  handoffs?: AgentTimelineHandoff[];
  /** Total run length in seconds. Inferred from spans and handoffs when omitted. */
  duration?: number;
  /** Epoch milliseconds when a live run started. Defaults to mount time. */
  startedAt?: number;
}

export interface AgentTimelineProps {
  /** The run to render. Defaults to a built-in incident investigation with five agents. */
  run?: AgentTimelineRun;
  /** Overrides run.agents. */
  agents?: AgentTimelineAgent[];
  /** Overrides run.spans. */
  spans?: AgentTimelineSpan[];
  /** Overrides run.handoffs. */
  handoffs?: AgentTimelineHandoff[];
  /** Heading. Defaults to run.title, then "Agent run". */
  title?: string;
  /** Replay from zero when the timeline scrolls into view. Defaults to true for the built-in run and false with data. */
  autoPlay?: boolean;
  /** Starting playback speed. 1 is real time. */
  speed?: number;
  /** Options in the speed control. The control hides when only one speed remains. */
  speeds?: number[];
  /** Follow a run in progress. Playback controls hide while live. */
  live?: boolean;
  /** Called when a span is pinned, with the span, or unpinned, with null. */
  onSpanSelect?: (span: AgentTimelineSpan | null) => void;
  /** Called once each time a replay reaches the end or a live run ends. */
  onComplete?: () => void;
  /** Overrides for every visible and announced string. */
  labels?: Partial<AgentTimelineLabels>;
  className?: string;
  /** Inline style on the root, for example to override --series-1 to --series-4. */
  style?: CSSProperties;
}
