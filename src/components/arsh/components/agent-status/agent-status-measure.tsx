"use client";

import type { RefObject } from "react";
import { styles } from "./agent-status.classes";
import { InlineActions, type InlineActionsProps } from "./agent-status-inline-actions";
import { AgentLabelStatic } from "./agent-status-label";
import type { AgentStatusLabels, StatusDisplay } from "./types";

export interface HiddenMeasureProps {
  collapsedRef: RefObject<HTMLDivElement | null>;
  expandedRef: RefObject<HTMLDivElement | null>;
  view: StatusDisplay;
  labels: AgentStatusLabels;
  timerText?: string;
  showCollapsedTimer: boolean;
  showExpandedTimer: boolean;
  reduced: boolean;
  compact: boolean;
  inline: Omit<InlineActionsProps, "labels" | "compact" | "reduced" | "measuring"> | null;
}

/**
 * Hidden, inert copies of the collapsed and expanded pill. Their natural widths
 * drive the root footprint, the animated surface width and the edge fade while
 * the visible shell never measures in the middle of a spring.
 */
export function HiddenMeasure({
  collapsedRef,
  expandedRef,
  view,
  labels,
  timerText,
  showCollapsedTimer,
  showExpandedTimer,
  reduced,
  compact,
  inline,
}: HiddenMeasureProps) {
  return (
    <div className={styles.ghosts} aria-hidden="true" inert>
      <div ref={collapsedRef} className={styles.ghostBox}>
        <span className={styles.head} data-actions={inline ? "" : undefined}>
          <span className={styles.orbSpace} />
          <AgentLabelStatic view={view} labels={labels} />
          {showCollapsedTimer && timerText ? (
            <span className={styles.timer}>{timerText}</span>
          ) : null}
        </span>
        {inline ? (
          <InlineActions {...inline} labels={labels} compact={compact} reduced={reduced} measuring />
        ) : null}
      </div>
      <div ref={expandedRef} className={styles.ghostBox}>
        <span className={styles.head}>
          <span className={styles.orbSpace} />
          <AgentLabelStatic view={view} labels={labels} />
          {showExpandedTimer && timerText ? (
            <span className={styles.timer}>{timerText}</span>
          ) : null}
        </span>
      </div>
    </div>
  );
}
