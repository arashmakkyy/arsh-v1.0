"use client";

import type { AgentLoopIteration } from "./agent-loop-types";
import { AgentLoopChipContent } from "./agent-loop-chip-content";
import type { ChipItem, RunSnapshot } from "./engine";
import type { AgentLoopGeometry, LaneBox } from "./geometry";
import type { AgentLoopTimeline } from "./timeline";

export interface AgentLoopChipsProps {
  timeline: AgentLoopTimeline;
  iterations: AgentLoopIteration[];
  geometry: AgentLoopGeometry;
  snapshot: RunSnapshot;
  reduced: boolean;
}

const CHIP_BASE =
  "pointer-events-none absolute flex items-center rounded-control border border-border bg-surface-raised px-2.5 shadow-resting";

interface ChipProps {
  slot: "act" | "verify" | "single" | "outgoing";
  chip: ChipItem;
  box: LaneBox;
  timeline: AgentLoopTimeline;
  iterations: AgentLoopIteration[];
  spinning: boolean;
  resolved?: boolean;
}

function Chip({ slot, chip, box, timeline, iterations, spinning, resolved = false }: ChipProps) {
  const beat = timeline.beats[chip.beatIndex];
  if (!beat) return null;
  const outgoing = slot === "outgoing";
  return (
    <div
      data-al-chip={outgoing ? undefined : slot}
      data-al-chip-outgoing={outgoing ? "" : undefined}
      data-al-kind={chip.kind}
      data-al-beat={chip.beatIndex}
      className={CHIP_BASE}
      style={{
        left: box.x,
        top: box.y,
        width: box.width,
        height: box.height,
        opacity: 0,
        visibility: outgoing ? "hidden" : undefined,
      }}
    >
      <AgentLoopChipContent
        beat={beat}
        iterations={iterations}
        spinning={spinning}
        resolved={resolved}
      />
    </div>
  );
}

export function AgentLoopChips({
  timeline,
  iterations,
  geometry,
  snapshot,
  reduced,
}: AgentLoopChipsProps) {
  const spinning = snapshot.phase === "running" && !reduced;

  if (!geometry.singleLane) {
    return (
      <>
        {snapshot.activeCall ? (
          <Chip
            slot="act"
            chip={snapshot.activeCall}
            box={geometry.lanes.act}
            timeline={timeline}
            iterations={iterations}
            spinning={spinning}
          />
        ) : null}
        {snapshot.activeVerify ? (
          <Chip
            slot="verify"
            chip={snapshot.activeVerify}
            box={geometry.lanes.verify}
            timeline={timeline}
            iterations={iterations}
            spinning={spinning}
          />
        ) : null}
      </>
    );
  }

  const latest: ChipItem | null =
    snapshot.lastLane === "verify" ? snapshot.activeVerify : snapshot.activeCall;

  return (
    <>
      {latest ? (
        <Chip
          slot="single"
          chip={latest}
          box={geometry.lanes.single}
          timeline={timeline}
          iterations={iterations}
          spinning={spinning}
        />
      ) : null}
      {snapshot.outgoing ? (
        <Chip
          slot="outgoing"
          chip={snapshot.outgoing}
          box={geometry.lanes.single}
          timeline={timeline}
          iterations={iterations}
          spinning={false}
          resolved
        />
      ) : null}
    </>
  );
}
