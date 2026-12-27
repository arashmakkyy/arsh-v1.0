"use client";

import { useId, useMemo, useRef, useState } from "react";
import type { CSSProperties } from "react";
import * as TooltipPrimitive from "@radix-ui/react-tooltip";
import { cn } from "./cn";
import { AgentLoopControls } from "./agent-loop-controls";
import { AgentLoopHeader } from "./agent-loop-header";
import { AgentLoopStage } from "./agent-loop-stage";
import {
  DEFAULT_MODEL,
  DEFAULT_TASK,
  SAMPLE_ITERATIONS,
  SAMPLE_SUMMARY,
} from "./agent-loop-defaults";
import { computeGeometry, ringWidthForContainer } from "./geometry";
import { mergeStationLabels, resolveSummary } from "./labels";
import { buildTimeline } from "./timeline";
import { useAgentLoop } from "./use-agent-loop";
import { useAgentLoopEnvironment } from "./use-agent-loop-env";
import type { AgentLoopProps } from "./agent-loop-types";

export type {
  AgentLoopCall,
  AgentLoopCallStatus,
  AgentLoopGather,
  AgentLoopIteration,
  AgentLoopModel,
  AgentLoopProps,
  AgentLoopStation,
  AgentLoopStatus,
  AgentLoopVerify,
} from "./agent-loop-types";
export {
  ClaudeMark,
  GithubMark,
  SlackColorMark,
  SlackMark,
  StripeMark,
} from "./agent-loop-marks";

export function AgentLoop({
  iterations = SAMPLE_ITERATIONS,
  task = DEFAULT_TASK,
  summary,
  model = DEFAULT_MODEL,
  title = "Agent loop",
  stationLabels,
  autoPlay = true,
  loop = false,
  speed,
  defaultSpeed = 1,
  onSpeedChange,
  controls = true,
  onStationChange,
  onDone,
  className,
  style,
}: AgentLoopProps) {
  const titleId = useId();
  const rootRef = useRef<HTMLElement>(null);
  const measureRef = useRef<HTMLDivElement>(null);
  const [portalLayer, setPortalLayer] = useState<HTMLDivElement | null>(null);
  const env = useAgentLoopEnvironment(measureRef);
  const geometry = useMemo(
    () => computeGeometry(env.containerWidth, ringWidthForContainer(env.containerWidth), env.rtl),
    [env.containerWidth, env.rtl],
  );
  const resolvedSummary = useMemo(
    () =>
      resolveSummary(
        iterations,
        buildTimeline(iterations),
        summary,
        SAMPLE_SUMMARY,
        iterations === SAMPLE_ITERATIONS,
      ),
    [iterations, summary],
  );
  const labels = useMemo(() => mergeStationLabels(stationLabels), [stationLabels]);
  const controller = useAgentLoop({
    rootRef,
    geometry,
    iterations,
    summary: resolvedSummary,
    autoPlay,
    loop,
    speed,
    defaultSpeed,
    reduced: env.reduced,
    reducedReady: env.reducedReady,
    onSpeedChange,
    onStationChange,
    onDone,
  });
  const showControls = controls && controller.timeline.beats.length > 0;

  return (
    <TooltipPrimitive.Provider delayDuration={250} skipDelayDuration={300}>
      <section
        ref={rootRef}
        role="group"
        aria-labelledby={titleId}
        className={cn(
          "arsh-agent-loop relative w-full max-w-[760px] min-w-0 rounded-surface border border-border bg-surface font-sans text-sm leading-body tracking-body text-foreground shadow-resting",
          className,
        )}
        style={{ "--al-accent": "var(--series-1)", ...style } as CSSProperties}
      >
        <div ref={measureRef} className="min-w-0 [container-type:inline-size]">
          <AgentLoopHeader
            titleId={titleId}
            title={title}
            phase={controller.phase}
            task={task}
            summary={resolvedSummary}
            reduced={env.reduced}
          />
          <AgentLoopStage
            geometry={geometry}
            timeline={controller.timeline}
            iterations={iterations}
            snapshot={controller.snapshot}
            phase={controller.phase}
            model={model}
            labels={labels}
            reduced={env.reduced}
          />
          {showControls ? (
            <AgentLoopControls
              phase={controller.phase}
              speed={controller.speed}
              restartFocusSignal={controller.restartFocusSignal}
              rtl={env.rtl}
              hasIterations={iterations.length > 0}
              portalLayer={portalLayer}
              onTogglePlay={controller.togglePlay}
              onStep={controller.step}
              onRestart={controller.restart}
              onSpeedChange={controller.changeSpeed}
            />
          ) : null}
        </div>
        <div ref={setPortalLayer} className="pointer-events-none absolute inset-0 z-50" />
        <p role="status" aria-live="polite" aria-atomic="true" className="sr-only">
          <span key={controller.snapshot.live.seq}>{controller.snapshot.live.text}</span>
        </p>
      </section>
    </TooltipPrimitive.Provider>
  );
}

export default AgentLoop;
