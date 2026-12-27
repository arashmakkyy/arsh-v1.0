"use client";

import { useCallback, useId, useMemo, useRef, useState } from "react";
import { useInView } from "motion/react";
import "./tokens.css";
import { cn } from "./cn";
import { styles } from "./agent-timeline.classes";
import { buildDataKey } from "./data-key";
import { defaultRun } from "./default-run";
import { formatCost, formatDuration, formatSpeedup } from "./format";
import { mergeLabels } from "./labels";
import { finalTotals, totalsFor } from "./metrics";
import { normalizeRun } from "./normalize";
import { TimelineCard } from "./timeline-card";
import { TimelineChart } from "./timeline-chart";
import { TimelineControls } from "./timeline-controls";
import { TimelineHeader } from "./timeline-header";
import { useSpanSelection } from "./use-span-selection";
import { useTimelineAnnouncement } from "./use-timeline-announcement";
import { useTimelineEnv } from "./use-timeline-env";
import { useTimelinePlayback } from "./use-timeline-playback";
import type { AgentTimelineProps } from "./types";

const DEFAULT_SPEEDS = [1, 2];

export function AgentTimeline({
  run: runProp,
  agents,
  spans,
  handoffs,
  title: titleProp,
  autoPlay,
  speed = 1,
  speeds = DEFAULT_SPEEDS,
  live = false,
  onSpanSelect,
  onComplete,
  labels: labelsProp,
  className,
  style,
}: AgentTimelineProps) {
  const titleId = useId();
  const labels = useMemo(() => mergeLabels(labelsProp), [labelsProp]);
  const rootRef = useRef<HTMLElement>(null);
  const spanElsRef = useRef(new Map<string, HTMLButtonElement>());

  const base = runProp ?? defaultRun;
  const hasCustomData =
    runProp !== undefined || agents !== undefined || spans !== undefined || handoffs !== undefined;
  const agentsInput = agents ?? base.agents;
  const spansInput = spans ?? base.spans;
  const handoffsInput = handoffs ?? base.handoffs ?? [];
  const dataKey = useMemo(
    () =>
      buildDataKey({
        agents: agentsInput,
        spans: spansInput,
        handoffs: handoffsInput,
        duration: base.duration,
        startedAt: base.startedAt,
      }),
    [agentsInput, spansInput, handoffsInput, base.duration, base.startedAt],
  );
  const run = useMemo(
    () =>
      normalizeRun({
        agents: agentsInput,
        spans: spansInput,
        handoffs: handoffsInput,
        title: base.title,
        duration: base.duration,
        live,
      }),
    [agentsInput, spansInput, handoffsInput, base.title, base.duration, live],
  );
  const title = titleProp ?? run.title ?? labels.defaultTitle;

  const env = useTimelineEnv(rootRef);
  const inView = useInView(rootRef, { amount: 0.35 });
  const playback = useTimelinePlayback({
    rootRef,
    duration: run.duration,
    live,
    startedAt: base.startedAt,
    autoPlay: autoPlay ?? !hasCustomData,
    reduced: env.reduced,
    inView,
    initialSpeed: speed,
    speeds,
    onComplete,
    resetKey: dataKey,
  });
  const { time, playing, finished, axisDuration, speed: activeSpeed, speedOptions } = playback;

  const totals = useMemo(() => finalTotals(run), [run]);
  const liveTotals = useMemo(() => totalsFor(run, time), [run, time]);
  const workingCount = useMemo(() => {
    let count = 0;
    for (const row of run.spansByRow) {
      if (row.some((span) => span.start <= time && time < span.end)) count += 1;
    }
    return count;
  }, [run, time]);
  const summarySegments = useMemo(() => {
    const segments = [labels.agents(run.agents.length), formatDuration(run.duration)];
    if (totals.speedup >= 1.1) segments.push(labels.faster(formatSpeedup(totals.speedup)));
    segments.push(formatCost(totals.cost));
    return segments;
  }, [labels, run.agents.length, run.duration, totals]);
  const summaryText = summarySegments.join(", ");
  const announcement = useTimelineAnnouncement({
    labels,
    playing,
    finished,
    live,
    time,
    summaryText,
    speedText: labels.speedValue(activeSpeed),
    resetKey: dataKey,
  });

  const selection = useSpanSelection({
    run,
    dataKey,
    rtl: env.rtl,
    time,
    spanElsRef,
    onSpanSelect,
  });
  const [restartSignal, setRestartSignal] = useState(0);
  const restart = playback.restart;
  const handleRestart = useCallback(() => {
    restart();
    setRestartSignal((value) => value + 1);
  }, [restart]);

  return (
    <section
      ref={rootRef}
      aria-labelledby={titleId}
      data-rtl={env.rtl ? "true" : undefined}
      className={cn(styles.root, className)}
      style={style}
      onKeyDown={selection.handleRootKeyDown}
    >
      <div className={styles.inner}>
        <TimelineHeader
          title={title}
          titleId={titleId}
          labels={labels}
          time={time}
          duration={run.duration}
          finalTotals={totals}
          liveTotals={liveTotals}
          summarySegments={summarySegments}
          playing={playing}
          finished={finished}
          live={live}
          reduced={env.reduced}
          workingCount={workingCount}
        />
        <TimelineChart
          run={run}
          labels={labels}
          time={time}
          finished={finished}
          live={live}
          axisDuration={axisDuration}
          rtl={env.rtl}
          pinnedId={selection.pinnedId}
          dimSpans={selection.dimSpans}
          hotHandoffs={selection.hotHandoffs}
          rovingId={selection.tabbableId}
          resetKey={dataKey}
          restartSignal={restartSignal}
          registerSpanRef={selection.registerSpanRef}
          onHover={selection.handleHover}
          onFocusSpan={selection.handleFocusSpan}
          onBlurSpan={selection.handleBlurSpan}
          onActivate={selection.handleActivate}
          onKeyDownSpan={selection.handleKeyDownSpan}
          onSeek={playback.seek}
          onBeginScrub={playback.beginScrub}
          onEndScrub={playback.endScrub}
        />
        <TimelineControls
          labels={labels}
          playing={playing}
          finished={finished}
          live={live}
          speed={activeSpeed}
          speedOptions={speedOptions}
          rtl={env.rtl}
          onToggle={playback.toggle}
          onRestart={handleRestart}
          onSpeedChange={playback.setSpeed}
        />
      </div>
      <TimelineCard
        span={selection.activeSpan}
        run={run}
        labels={labels}
        rtl={env.rtl}
        reduced={env.reduced}
        time={time}
        rootRef={rootRef}
        spanElsRef={spanElsRef}
      />
      <p className={styles.srOnly} aria-live="polite">
        {announcement}
      </p>
    </section>
  );
}

export default AgentTimeline;
