"use client";

import { AgentLoopCenter } from "./agent-loop-center";
import { AgentLoopChips } from "./agent-loop-chips";
import { AgentLoopContext } from "./agent-loop-context";
import { AgentLoopRing } from "./agent-loop-ring";
import { AgentLoopStationLabels } from "./agent-loop-station-labels";
import type {
  AgentLoopIteration,
  AgentLoopModel,
  AgentLoopStation,
  AgentLoopStatus,
} from "./agent-loop-types";
import type { RunSnapshot } from "./engine";
import { WIDE_BREAKPOINT, type AgentLoopGeometry } from "./geometry";
import type { AgentLoopTimeline, BeatKind } from "./timeline";

export interface AgentLoopStageProps {
  geometry: AgentLoopGeometry;
  timeline: AgentLoopTimeline;
  iterations: AgentLoopIteration[];
  snapshot: RunSnapshot;
  phase: AgentLoopStatus;
  model: AgentLoopModel | null;
  labels: Record<AgentLoopStation, string>;
  reduced: boolean;
}

const BEAT_STATION: Record<BeatKind, AgentLoopStation | null> = {
  gather: "gather",
  call: "act",
  verify: "verify",
  end: null,
};

function activeStationAt(
  phase: AgentLoopStatus,
  timeline: AgentLoopTimeline,
  snapshot: RunSnapshot,
): AgentLoopStation | null {
  if (phase !== "running" && phase !== "paused") return null;
  const beat = timeline.beats[snapshot.arrivedIndex];
  return beat ? BEAT_STATION[beat.kind] : null;
}

export function AgentLoopStage({
  geometry,
  timeline,
  iterations,
  snapshot,
  phase,
  model,
  labels,
  reduced,
}: AgentLoopStageProps) {
  const activeStation = activeStationAt(phase, timeline, snapshot);
  const currentLoop = Math.min(timeline.loopCount, Math.max(1, snapshot.gatheredCount));
  const wide = geometry.containerWidth >= WIDE_BREAKPOINT;
  const showContext = iterations.length > 0;
  const contextColumns = geometry.containerWidth >= 460 ? 2 : 1;

  const ring = (
    <div
      className="relative mx-auto shrink-0"
      style={{ width: geometry.width, height: geometry.height }}
    >
      <AgentLoopRing geometry={geometry} activeStation={activeStation} />
      <AgentLoopStationLabels
        geometry={geometry}
        labels={labels}
        activeStation={activeStation}
        running={phase === "running"}
      />
      <AgentLoopCenter
        geometry={geometry}
        model={model}
        loopCount={timeline.loopCount}
        currentLoop={currentLoop}
        phase={phase}
        reduced={reduced}
      />
      <AgentLoopChips
        timeline={timeline}
        iterations={iterations}
        geometry={geometry}
        snapshot={snapshot}
        reduced={reduced}
      />
    </div>
  );

  const context = showContext ? (
    <AgentLoopContext
      iterations={iterations}
      gatheredCount={snapshot.gatheredCount}
      columns={wide ? 1 : contextColumns}
    />
  ) : null;

  return (
    <div className="px-4 pb-3 pt-1">
      {wide ? (
        showContext ? (
          <div className="grid grid-cols-[minmax(0,1fr)_192px] items-start gap-6">
            {ring}
            {context}
          </div>
        ) : (
          <div className="flex justify-center">{ring}</div>
        )
      ) : (
        <div className="flex flex-col gap-4">
          {ring}
          {context}
        </div>
      )}
    </div>
  );
}
