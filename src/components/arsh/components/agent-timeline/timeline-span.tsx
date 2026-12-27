"use client";

import type { CSSProperties, KeyboardEvent } from "react";
import { CircleX, RotateCw } from "lucide-react";
import { styles } from "./agent-timeline.classes";
import { formatDuration, formatTokens } from "./format";
import type { AgentTimelineLabels } from "./labels";
import type { NormalizedSpan } from "./normalize";

export type SpanVisualState = "active" | "done";

export interface TimelineSpanProps {
  span: NormalizedSpan;
  agentName: string;
  labels: AgentTimelineLabels;
  state: SpanVisualState;
  pinned: boolean;
  dimmed: boolean;
  tabbable: boolean;
  registerRef: (id: string, node: HTMLButtonElement | null) => void;
  onHover: (id: string | null) => void;
  onFocus: (id: string) => void;
  onBlur: (id: string) => void;
  onActivate: (span: NormalizedSpan) => void;
  onKeyDown: (event: KeyboardEvent<HTMLButtonElement>, span: NormalizedSpan) => void;
}

export function TimelineSpan({
  span,
  agentName,
  labels,
  state,
  pinned,
  dimmed,
  tabbable,
  registerRef,
  onHover,
  onFocus,
  onBlur,
  onActivate,
  onKeyDown,
}: TimelineSpanProps) {
  const failed = span.status === "failed";
  const failedLook = failed && state !== "active";
  const endLabel = span.open ? labels.now : formatDuration(span.end);
  const duration = span.open ? 1e9 : Math.max(0, span.end - span.start);
  const range = labels.range(formatDuration(span.start), endLabel);
  const aria = labels.spanName({
    agent: agentName,
    kind: labels.kind[span.kind],
    tool: span.toolName,
    failed,
    retry: span.retry,
    label: span.label,
    range,
    tokens: span.tokens > 0 ? formatTokens(span.tokens) : undefined,
  });

  return (
    <button
      ref={(node) => registerRef(span.id, node)}
      type="button"
      className={styles.span}
      data-kind={span.kind}
      data-state={state}
      data-failed={failedLook ? "true" : undefined}
      data-dim={dimmed ? "true" : undefined}
      data-span-id={span.id}
      aria-pressed={pinned}
      aria-label={aria}
      tabIndex={tabbable ? 0 : -1}
      style={{ "--s": span.start, "--d": duration } as CSSProperties}
      onPointerEnter={() => onHover(span.id)}
      onPointerLeave={() => onHover(null)}
      onFocus={(event) => {
        if (event.currentTarget.matches(":focus-visible")) onFocus(span.id);
      }}
      onBlur={() => onBlur(span.id)}
      onClick={() => onActivate(span)}
      onKeyDown={(event) => onKeyDown(event, span)}
    >
      {failedLook ? (
        <CircleX className={styles.spanIcon} strokeWidth={2} aria-hidden="true" />
      ) : null}
      {span.retry ? (
        <RotateCw className={styles.spanIcon} strokeWidth={2} aria-hidden="true" />
      ) : null}
    </button>
  );
}
