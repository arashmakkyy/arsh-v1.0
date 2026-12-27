"use client";

import type { CSSProperties, ReactNode } from "react";
import { CircleX, CornerDownRight, RotateCw } from "lucide-react";
import { styles } from "./agent-timeline.classes";
import { formatDuration, formatTokens } from "./format";
import type { AgentTimelineLabels } from "./labels";
import type { NormalizedRun, NormalizedSpan } from "./normalize";

export interface CardContentProps {
  span: NormalizedSpan;
  run: NormalizedRun;
  labels: AgentTimelineLabels;
  time: number;
}

function NoteArrow({ incoming }: { incoming: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {incoming ? (
        <>
          <path d="M13 6H8.5C6.01472 6 4 8.01472 4 10.5C4 12.9853 6.01472 15 8.5 15H20" />
          <path d="M17 12C17 12 20 14.2095 20 15C20 15.7906 17 18 17 18" />
        </>
      ) : (
        <>
          <path d="M11 6H15.5C17.9853 6 20 8.01472 20 10.5C20 12.9853 17.9853 15 15.5 15H4" />
          <path d="M6.99998 12C6.99998 12 4.00001 14.2095 4 15C3.99999 15.7906 7 18 7 18" />
        </>
      )}
    </svg>
  );
}

export function CardContent({ span, run, labels, time }: CardContentProps) {
  const agent = run.agents[span.rowIndex];
  if (!agent) return null;
  const failed = span.status === "failed";
  const duration = span.open
    ? Math.max(0, time - span.start)
    : Math.max(0, span.end - span.start);
  const handoffsDuring = run.handoffs.filter(
    (handoff) => handoff.at > span.start + 1e-6 && handoff.at <= span.end + 1e-6,
  ).length;
  const showTool = span.kind === "tool" && Boolean(span.toolName);
  const agentName = (id: string) =>
    run.agents.find((agent) => agent.id === id)?.name.toLowerCase() ?? id;
  const labelled = run.handoffs.filter((handoff) => Boolean(handoff.label));
  const outgoing = labelled.filter((handoff) => handoff.fromSpanId === span.id);
  const incoming = labelled.filter((handoff) => handoff.toSpanId === span.id);

  let note: ReactNode = null;
  if (failed) {
    note = (
      <p className={styles.cardFailed}>
        <CircleX strokeWidth={1.75} aria-hidden="true" />
        <span>{span.detail ? labels.failedWithDetail(span.detail) : labels.failed}</span>
      </p>
    );
  } else if (span.retry) {
    note = (
      <p className={styles.cardNote}>
        <RotateCw strokeWidth={1.75} aria-hidden="true" />
        <span>{span.detail ?? labels.retryNote}</span>
      </p>
    );
  } else {
    const result = outgoing.find((handoff) => handoff.kind === "result");
    const singleDispatch =
      span.kind === "waiting" && outgoing.length === 1 ? outgoing[0] : undefined;
    if (span.kind === "waiting" && handoffsDuring > 0 && !singleDispatch) {
      note = (
        <p className={styles.cardNote}>
          <CornerDownRight strokeWidth={1.75} aria-hidden="true" />
          <span>{labels.handoffsDuring(handoffsDuring)}</span>
        </p>
      );
    } else if (result || singleDispatch) {
      const handoff = (result ?? singleDispatch)!;
      note = (
        <p className={styles.cardNote}>
          <NoteArrow incoming={false} />
          <span>
            {labels.card.to(agentName(handoff.to))}: {handoff.label}
          </span>
        </p>
      );
    } else if (incoming.length > 0) {
      const handoff = incoming[incoming.length - 1]!;
      note = (
        <p className={styles.cardNote}>
          <NoteArrow incoming />
          <span>
            {labels.card.from(agentName(handoff.from))}: {handoff.label}
          </span>
        </p>
      );
    }
  }

  if (!note && span.detail) {
    note = (
      <p className={styles.cardNote}>
        <span>{span.detail}</span>
      </p>
    );
  }

  return (
    <div className={styles.cardBody}>
      <p
        className={styles.cardHead}
        style={{ "--c": agent.color } as CSSProperties}
      >
        <span className={styles.dot} aria-hidden="true" />
        <span className={styles.cardAgent}>{agent.name}</span>
        {agent.model ? <span className={styles.cardModel}>{agent.model}</span> : null}
      </p>
      <p className={styles.cardLabel} dir="auto">
        {span.retry ? labels.retried(span.label) : span.label}
      </p>
      <p className={styles.cardMeta}>
        {showTool ? (
          <span className={styles.cardTool}>
            {span.toolMark ? (
              <span className={styles.mark} aria-hidden="true">
                {span.toolMark}
              </span>
            ) : null}
            {span.toolName}
          </span>
        ) : (
          <span>{labels.kind[span.kind]}</span>
        )}
        <span className={styles.sep} aria-hidden="true">
          {labels.separator}
        </span>
        <span className={styles.tabular}>{formatDuration(duration)}</span>
        {span.tokens > 0 ? (
          <>
            <span className={styles.sep} aria-hidden="true">
              {labels.separator}
            </span>
            <span className={styles.tabular}>{labels.tokens(formatTokens(span.tokens))}</span>
          </>
        ) : null}
      </p>
      {note}
    </div>
  );
}
