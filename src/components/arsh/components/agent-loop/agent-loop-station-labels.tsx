"use client";

import { Layers, ShieldCheck, Zap } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { TextShimmer } from "../text-shimmer";
import { cn } from "./cn";
import { NODE_RADIUS, type AgentLoopGeometry } from "./geometry";
import type { AgentLoopStation } from "./agent-loop-types";

export interface AgentLoopStationLabelsProps {
  geometry: AgentLoopGeometry;
  labels: Record<AgentLoopStation, string>;
  activeStation: AgentLoopStation | null;
  running: boolean;
}

const STATION_ICONS: Record<AgentLoopStation, LucideIcon> = {
  gather: Layers,
  act: Zap,
  verify: ShieldCheck,
};

const LABEL_GAP = 8;
const MAX_OUTER_LABEL = 150;

function outerBox(
  station: "act" | "verify",
  geometry: AgentLoopGeometry,
): { start: number; width: number } {
  const node = geometry.nodes[station];
  const outerOnRight = station === "act" ? !geometry.mirror : geometry.mirror;
  const anchor = outerOnRight ? node.x + NODE_RADIUS + LABEL_GAP : node.x - NODE_RADIUS - LABEL_GAP;
  if (outerOnRight) {
    return { start: anchor, width: Math.max(0, Math.min(MAX_OUTER_LABEL, geometry.width - anchor)) };
  }
  const width = Math.max(0, Math.min(MAX_OUTER_LABEL, anchor));
  return { start: anchor - width, width };
}

interface StationLabelProps {
  station: AgentLoopStation;
  label: string;
  active: boolean;
  running: boolean;
  compact: boolean;
  available: number;
}

function StationLabel({
  station,
  label,
  active,
  running,
  compact,
  available,
}: StationLabelProps) {
  const Icon = STATION_ICONS[station];
  const fontPx = compact ? 10 : 11;
  const iconWidth = compact ? 0 : 18;
  const fits = label.length * fontPx * 0.6 + iconWidth <= available;
  const colorClass = active ? "text-[var(--al-accent)]" : "text-secondary";

  return (
    <span
      className="flex min-w-0 items-center gap-1.5 overflow-hidden"
      style={{ fontSize: fontPx }}
    >
      {compact ? null : (
        <Icon
          size={12}
          strokeWidth={2}
          aria-hidden="true"
          className={cn("shrink-0", active ? "text-[var(--al-accent)]" : "text-muted")}
        />
      )}
      {fits ? (
        <TextShimmer
          active={active && running}
          className={cn("whitespace-nowrap font-medium leading-none", colorClass)}
        >
          {label}
        </TextShimmer>
      ) : (
        <span className={cn("min-w-0 truncate font-medium leading-none", colorClass)}>
          {label}
        </span>
      )}
    </span>
  );
}

export function AgentLoopStationLabels({
  geometry,
  labels,
  activeStation,
  running,
}: AgentLoopStationLabelsProps) {
  const gather = geometry.nodes.gather;
  const gatherMax = Math.max(0, Math.min(220, geometry.width - 12));
  const actBox = outerBox("act", geometry);
  const verifyBox = outerBox("verify", geometry);
  const actNode = geometry.nodes.act;
  const verifyNode = geometry.nodes.verify;

  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden="true">
      <div
        className="absolute flex h-5 items-center justify-center"
        style={{
          left: gather.x,
          top: 4,
          maxWidth: gatherMax,
          transform: "translateX(-50%)",
        }}
      >
        <StationLabel
          station="gather"
          label={labels.gather}
          active={activeStation === "gather"}
          running={running}
          compact={geometry.compact}
          available={gatherMax}
        />
      </div>

      <div
        className="absolute flex h-5 items-center justify-start overflow-hidden text-start"
        style={{
          left: actBox.start,
          top: actNode.y,
          width: actBox.width,
          transform: "translateY(-50%)",
        }}
      >
        <StationLabel
          station="act"
          label={labels.act}
          active={activeStation === "act"}
          running={running}
          compact={geometry.compact}
          available={actBox.width}
        />
      </div>

      <div
        className="absolute flex h-5 items-center justify-end overflow-hidden text-end"
        style={{
          left: verifyBox.start,
          top: verifyNode.y,
          width: verifyBox.width,
          transform: "translateY(-50%)",
        }}
      >
        <StationLabel
          station="verify"
          label={labels.verify}
          active={activeStation === "verify"}
          running={running}
          compact={geometry.compact}
          available={verifyBox.width}
        />
      </div>
    </div>
  );
}
