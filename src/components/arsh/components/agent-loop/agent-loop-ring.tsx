"use client";

import { useId } from "react";
import {
  NODE_RADIUS,
  READY_ANGLE,
  mirroredPolar,
  ringDrawPath,
  type AgentLoopGeometry,
} from "./geometry";
import type { AgentLoopStation } from "./agent-loop-types";

const STATIONS: AgentLoopStation[] = ["gather", "act", "verify"];
const CHEVRON_ANGLES = [65, 180, 295];
const LANES = ["act", "verify"] as const;

export interface AgentLoopRingProps {
  geometry: AgentLoopGeometry;
  activeStation: AgentLoopStation | null;
}

export function AgentLoopRing({ geometry, activeStation }: AgentLoopRingProps) {
  const gradientId = `al-trail-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const { cx, cy, radius, mirror } = geometry;
  const circumference = 2 * Math.PI * radius;
  const ready = mirroredPolar(cx, cy, radius, READY_ANGLE, mirror);

  return (
    <svg
      width={geometry.width}
      height={geometry.height}
      viewBox={`0 0 ${geometry.width} ${geometry.height}`}
      className="pointer-events-none absolute inset-0 overflow-visible"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient
          id={gradientId}
          data-al-trail-grad
          gradientUnits="userSpaceOnUse"
          x1={ready.x}
          y1={ready.y}
          x2={ready.x}
          y2={ready.y}
        >
          <stop offset="0%" stopColor="var(--al-accent)" stopOpacity="0" />
          <stop offset="55%" stopColor="var(--al-accent)" stopOpacity="0.35" />
          <stop offset="100%" stopColor="var(--al-accent)" stopOpacity="0.95" />
        </linearGradient>
      </defs>

      <circle cx={cx} cy={cy} r={radius} fill="none" stroke="var(--border)" strokeWidth={1.5} />

      <g data-al-chevrons>
        {CHEVRON_ANGLES.map((angle) => {
          const point = mirroredPolar(cx, cy, radius, angle, mirror);
          const rotation = mirror ? 180 - angle : angle;
          return (
            <path
              key={angle}
              d="M -2.6 -3 L 1.6 0 L -2.6 3"
              transform={`translate(${point.x.toFixed(2)} ${point.y.toFixed(2)}) rotate(${rotation})`}
              fill="none"
              stroke="var(--border-strong)"
              strokeWidth={1.4}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          );
        })}
      </g>

      <path
        data-al-ring-draw
        d={ringDrawPath(cx, cy, radius, mirror)}
        fill="none"
        stroke="var(--al-accent)"
        strokeWidth={1.75}
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={circumference}
        opacity={0}
      />

      <path
        data-al-trail
        d=""
        fill="none"
        stroke={`url(#${gradientId})`}
        strokeWidth={3.2}
        strokeLinecap="round"
        opacity={0}
      />

      <g data-al-head transform={`translate(${ready.x.toFixed(2)} ${ready.y.toFixed(2)})`}>
        <circle r={13} fill="var(--al-accent)" opacity={0.12} />
        <circle r={8.5} fill="var(--al-accent)" opacity={0.22} />
        <circle r={4.5} fill="var(--al-accent)" stroke="var(--surface)" strokeWidth={2} />
      </g>

      {LANES.map((lane) => (
        <g key={lane} data-al-pin={lane} opacity={0}>
          <line data-al-pin-line stroke="var(--al-accent)" strokeWidth={1.5} strokeLinecap="round" />
          <circle data-al-pin-dot r={2.5} fill="var(--al-accent)" opacity={0} />
        </g>
      ))}

      {STATIONS.map((station) => {
        const point = geometry.nodes[station];
        const active = activeStation === station;
        return (
          <g key={station}>
            <circle
              cx={point.x}
              cy={point.y}
              r={NODE_RADIUS + 5}
              fill="none"
              stroke="var(--al-accent)"
              strokeWidth={1.25}
              className="transition-[opacity,transform] duration-300 ease-out motion-reduce:transition-none"
              style={{
                opacity: active ? 0.5 : 0,
                transform: `scale(${active ? 1 : 0.6})`,
                transformOrigin: `${point.x}px ${point.y}px`,
              }}
            />
            <circle
              cx={point.x}
              cy={point.y}
              r={NODE_RADIUS}
              strokeWidth={1.5}
              className="transition-[fill,stroke] duration-200 ease-out motion-reduce:transition-none"
              style={{
                fill: active ? "var(--al-accent)" : "var(--surface)",
                stroke: active ? "var(--al-accent)" : "var(--border-strong)",
              }}
            />
            <circle
              cx={point.x}
              cy={point.y}
              r={2.5}
              className="transition-[fill] duration-200 ease-out motion-reduce:transition-none"
              style={{ fill: active ? "var(--background)" : "var(--border-strong)" }}
            />
          </g>
        );
      })}
    </svg>
  );
}
