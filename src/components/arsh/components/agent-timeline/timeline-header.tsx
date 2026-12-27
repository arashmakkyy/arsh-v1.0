"use client";

import { Fragment } from "react";
import type { ReactNode } from "react";
import { CircleCheck } from "lucide-react";
import { styles } from "./agent-timeline.classes";
import { formatCost, formatDuration, formatTokens } from "./format";
import type { AgentTimelineLabels } from "./labels";
import type { RunTotals } from "./metrics";

export interface TimelineHeaderProps {
  title: string;
  titleId: string;
  labels: AgentTimelineLabels;
  time: number;
  duration: number;
  finalTotals: RunTotals;
  liveTotals: RunTotals;
  summarySegments: string[];
  playing: boolean;
  finished: boolean;
  live: boolean;
  reduced: boolean;
  workingCount: number;
}

function Count({ sizer, children }: { sizer: string; children: ReactNode }) {
  return (
    <span className={styles.count}>
      <span className={styles.countSizer} aria-hidden="true">
        {sizer}
      </span>
      <span className={styles.countValue}>{children}</span>
    </span>
  );
}

export function TimelineHeader({
  title,
  titleId,
  labels,
  time,
  duration,
  finalTotals,
  liveTotals,
  summarySegments,
  playing,
  finished,
  live,
  reduced,
  workingCount,
}: TimelineHeaderProps) {
  const running = playing || live;
  const started = running || finished || time > 0.0001;
  const current = Math.min(Math.max(time, 0), duration);

  return (
    <header className={styles.header}>
      <h3 id={titleId} className={styles.title}>
        {title}
      </h3>
      <div className={styles.status}>
        <p
          className={styles.layer}
          data-on={finished ? undefined : "true"}
          aria-hidden={finished || undefined}
        >
          <span className={styles.word}>
            <span
              className={styles.wordItem}
              data-on={running && !finished ? "true" : undefined}
            >
              <span
                className={styles.shimmer}
                data-animated={running && !reduced && !finished ? "true" : undefined}
              >
                {live ? labels.status.live : labels.status.playing}
              </span>
            </span>
            <span
              className={styles.wordItem}
              data-on={!running && started && !finished ? "true" : undefined}
            >
              {labels.status.paused}
            </span>
            <span className={styles.wordItem} data-on={!started ? "true" : undefined}>
              {labels.status.ready}
            </span>
          </span>
          <span className={styles.sep} aria-hidden="true">
            {`\u00a0${labels.separator}`}
          </span>{" "}
          <span className={styles.part}>
            <Count sizer={formatDuration(duration)}>{formatDuration(current)}</Count>
          </span>
          <span className={styles.sep} aria-hidden="true">
            {`\u00a0${labels.separator}`}
          </span>{" "}
          <span className={styles.part}>
            <Count sizer={formatTokens(finalTotals.tokens)}>
              {formatTokens(liveTotals.tokens)}
            </Count>{" "}
            <span className={styles.unit}>{labels.tokensUnit}</span>
          </span>
          <span className={styles.sep} aria-hidden="true">
            {`\u00a0${labels.separator}`}
          </span>{" "}
          <span className={styles.part}>
            <span className={styles.count}>
              <span className={styles.countValue}>{formatCost(liveTotals.cost)}</span>
            </span>
          </span>
          <span className={styles.srOnly}>{`, ${labels.working(workingCount)}`}</span>
        </p>

        <p
          className={styles.layer}
          data-on={finished ? "true" : undefined}
          aria-hidden={!finished || undefined}
        >
          <CircleCheck className={styles.doneIcon} strokeWidth={1.75} aria-hidden="true" />
          <span className={styles.srOnly}>{labels.finishedPrefix}</span>
          {summarySegments.map((segment, index) => (
            <Fragment key={`${index}-${segment}`}>
              {index > 0 ? (
                <>
                  <span className={styles.sep} aria-hidden="true">
                    {`\u00a0${labels.separator}`}
                  </span>{" "}
                </>
              ) : null}
              <span className={styles.part}>{segment}</span>
            </Fragment>
          ))}
        </p>
      </div>
    </header>
  );
}
