"use client";

import { useId, useMemo, useRef } from "react";
import type { CSSProperties, KeyboardEvent } from "react";
import { styles } from "./agent-timeline.classes";
import { buildTicks, ROW_HEIGHT, ROW_PAD } from "./geometry";
import type { AgentTimelineLabels } from "./labels";
import { inferModelKind, ModelMark } from "./marks";
import type { NormalizedRun, NormalizedSpan } from "./normalize";
import { TimelineAxis } from "./timeline-axis";
import { TimelineLinks, TimelinePorts } from "./timeline-connectors";
import { TimelineSpan } from "./timeline-span";
import type { SpanVisualState } from "./timeline-span";
import { useChartScroll } from "./use-chart-scroll";

export interface TimelineChartProps {
  run: NormalizedRun;
  labels: AgentTimelineLabels;
  time: number;
  finished: boolean;
  live: boolean;
  axisDuration: number;
  rtl: boolean;
  pinnedId: string | null;
  dimSpans: Set<string> | null;
  hotHandoffs: Set<string> | null;
  rovingId: string | null;
  resetKey: string;
  restartSignal: number;
  registerSpanRef: (id: string, node: HTMLButtonElement | null) => void;
  onHover: (id: string | null) => void;
  onFocusSpan: (id: string) => void;
  onBlurSpan: (id: string) => void;
  onActivate: (span: NormalizedSpan) => void;
  onKeyDownSpan: (event: KeyboardEvent<HTMLButtonElement>, span: NormalizedSpan) => void;
  onSeek: (time: number) => void;
  onBeginScrub: () => void;
  onEndScrub: () => void;
}

export function TimelineChart({
  run,
  labels,
  time,
  finished,
  live,
  axisDuration,
  rtl,
  pinnedId,
  dimSpans,
  hotHandoffs,
  rovingId,
  resetKey,
  restartSignal,
  registerSpanRef,
  onHover,
  onFocusSpan,
  onBlurSpan,
  onActivate,
  onKeyDownSpan,
  onSeek,
  onBeginScrub,
  onEndScrub,
}: TimelineChartProps) {
  const rowBaseId = useId();
  const playheadRef = useRef<HTMLDivElement>(null);
  const { scrollerRef, scrolled, handleScroll } = useChartScroll({
    resetKey,
    restartSignal,
    time,
    axisDuration,
    rtl,
    playing: !finished,
    playheadRef,
  });
  const rowsHeight = ROW_PAD + run.agents.length * ROW_HEIGHT;
  const ticks = useMemo(() => buildTicks(axisDuration), [axisDuration]);
  const pathActive = hotHandoffs !== null;

  return (
    <div
      ref={scrollerRef}
      className={styles.scroller}
      data-scrolled={scrolled ? "true" : undefined}
      onScroll={handleScroll}
    >
      <div
        className={styles.body}
        style={{ "--axis": axisDuration, "--rows-h": `${rowsHeight}px` } as CSSProperties}
      >
        <div className={styles.labels}>
          {run.agents.map((agent, rowIndex) => {
            const rowId = `${rowBaseId}-row-${rowIndex}`;
            const hasMark = Boolean(agent.mark) || inferModelKind(agent.model) !== null;
            return (
              <div
                key={agent.id}
                id={rowId}
                className={styles.label}
                style={{ "--c": agent.color } as CSSProperties}
              >
                <span className={styles.dot} aria-hidden="true" />
                <span className={styles.labelText}>
                  <span className={styles.name}>{agent.name}</span>
                  {agent.model ? (
                    <span className={styles.model}>
                      {hasMark ? (
                        <span className={styles.mark} aria-hidden="true">
                          <ModelMark model={agent.model} mark={agent.mark} />
                        </span>
                      ) : null}
                      <span className={styles.modelName} dir="auto">
                        {agent.model}
                      </span>
                    </span>
                  ) : null}
                </span>
              </div>
            );
          })}
        </div>

        <div className={styles.track}>
          <div className={styles.plot} data-path={pathActive ? "true" : undefined}>
            <div className={styles.grid} aria-hidden="true">
              {ticks.map((tick) => {
                const seconds = String(Number(tick.toFixed(6)));
                return (
                  <span
                    key={tick}
                    className={styles.gridline}
                    style={{ insetInlineStart: `calc(${seconds} / var(--axis) * 100%)` }}
                  />
                );
              })}
            </div>

            <TimelineLinks
              handoffs={run.handoffs}
              time={time}
              pathActive={pathActive}
              hotHandoffs={hotHandoffs}
            />

            {run.agents.map((agent, rowIndex) => {
              const rowId = `${rowBaseId}-row-${rowIndex}`;
              const rowSpans = run.spansByRow[rowIndex] ?? [];
              return (
                <div
                  key={agent.id}
                  role="group"
                  aria-labelledby={rowId}
                  data-agent-id={agent.id}
                  className={styles.row}
                  style={
                    {
                      "--c": agent.color,
                      insetBlockStart: `${ROW_PAD + ROW_HEIGHT * rowIndex}px`,
                    } as CSSProperties
                  }
                >
                  {rowSpans.map((span) => {
                    if (time < span.start - 0.0001) return null;
                    const state: SpanVisualState =
                      time < span.end - 0.0001 ? "active" : "done";
                    return (
                      <TimelineSpan
                        key={span.id}
                        span={span}
                        agentName={agent.name}
                        labels={labels}
                        state={state}
                        pinned={pinnedId === span.id}
                        dimmed={dimSpans !== null && dimSpans.has(span.id)}
                        tabbable={rovingId === span.id}
                        registerRef={registerSpanRef}
                        onHover={onHover}
                        onFocus={onFocusSpan}
                        onBlur={onBlurSpan}
                        onActivate={onActivate}
                        onKeyDown={onKeyDownSpan}
                      />
                    );
                  })}
                </div>
              );
            })}

            <TimelinePorts
              handoffs={run.handoffs}
              time={time}
              pathActive={pathActive}
              hotHandoffs={hotHandoffs}
            />

            <div
              ref={playheadRef}
              className={styles.playhead}
              data-settled={finished ? "true" : undefined}
              aria-hidden="true"
            />

            <TimelineAxis
              axisDuration={axisDuration}
              time={time}
              rtl={rtl}
              labels={labels}
              live={live}
              onSeek={onSeek}
              onBeginScrub={onBeginScrub}
              onEndScrub={onEndScrub}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
