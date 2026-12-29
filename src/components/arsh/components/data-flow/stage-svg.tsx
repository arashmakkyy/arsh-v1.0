import type { RefObject } from "react";
import { RECORDS } from "./engine";
import type { FrameRefs } from "./frame";
import { pathD, type Layout, type Point } from "./geometry";
import type { DataFlowDestination } from "./types";

export const PATH_STROKE = "color-mix(in oklab, var(--foreground) 16%, transparent)";

interface PathLayerProps {
  layout: Layout;
  pathState: (kind: "in" | "out", index: number) => { stroke: string; opacity: number };
}

export function PathLayer({ layout, pathState }: PathLayerProps) {
  return (
    <svg
      className="absolute inset-0 rtl:-scale-x-100"
      viewBox={`0 0 ${layout.width} ${layout.height}`}
      width={layout.width}
      height={layout.height}
      aria-hidden="true"
      focusable="false"
    >
      {layout.inPaths.map((pts, i) => (
        <path
          key={`in-${i}`}
          d={pathD(pts, false)}
          fill="none"
          strokeWidth={1.25}
          style={{ transition: "stroke 200ms, opacity 200ms" }}
          {...pathState("in", i)}
        />
      ))}
      {layout.outPaths.map((pts, i) => (
        <path
          key={`out-${i}`}
          d={pathD(pts, true)}
          fill="none"
          strokeWidth={1.25}
          style={{ transition: "stroke 200ms, opacity 200ms" }}
          {...pathState("out", i)}
        />
      ))}
    </svg>
  );
}

interface RecordLayerProps {
  layout: Layout;
  destinations: DataFlowDestination[];
  accent: string;
  refs: RefObject<FrameRefs>;
}

export function RecordLayer({ layout, destinations, accent, refs }: RecordLayerProps) {
  const r = refs.current;
  return (
    <svg
      className="pointer-events-none absolute inset-0 rtl:-scale-x-100"
      viewBox={`0 0 ${layout.width} ${layout.height}`}
      width={layout.width}
      height={layout.height}
      aria-hidden="true"
      focusable="false"
    >
      <g
        ref={(el) => {
          r.ring = el;
        }}
      >
        <circle
          r={layout.core.size * 0.24}
          fill="none"
          stroke={PATH_STROKE}
          strokeWidth={1.25}
          strokeDasharray="1.5 5"
        />
      </g>
      <rect
        ref={(el) => {
          r.pulse = el;
        }}
        x={-layout.core.size / 2}
        y={-layout.core.size / 2}
        width={layout.core.size}
        height={layout.core.size}
        rx={layout.core.size * 0.28}
        fill="none"
        stroke={accent}
        strokeWidth={1.25}
        opacity={0}
      />
      {[...layout.sources, ...layout.destinations].map((chip, i) => (
        <g key={`port-${i}`}>
          <circle
            cx={chip.port.x}
            cy={chip.port.y}
            r={3.5}
            fill="var(--surface)"
            stroke={PATH_STROKE}
            strokeWidth={1.25}
          />
          <circle
            ref={(el) => {
              r.portHits[i] = el;
            }}
            cx={chip.port.x}
            cy={chip.port.y}
            r={2.25}
            fill={accent}
            fillOpacity={0}
          />
        </g>
      ))}
      {Array.from({ length: RECORDS }, (_, slot) => (
        <g key={`rec-${slot}`}>
          <path
            ref={(el) => {
              r.inTrails[slot] = el;
            }}
            d={pathD(layout.inPaths[0] as Point[], false)}
            pathLength={1000}
            fill="none"
            stroke="color-mix(in oklab, var(--foreground) 42%, transparent)"
            strokeWidth={1.5}
            strokeLinecap="round"
            opacity={0}
          />
          {destinations.map((dest, j) => (
            <g key={dest.id ?? dest.label}>
              <path
                ref={(el) => {
                  (r.outTrails[slot] ??= [])[j] = el;
                }}
                d={pathD(layout.outPaths[j] as Point[], true)}
                pathLength={1000}
                fill="none"
                stroke={accent}
                strokeWidth={1.5}
                strokeLinecap="round"
                opacity={0}
              />
              <g
                ref={(el) => {
                  (r.outGroups[slot] ??= [])[j] = el;
                }}
                opacity={0}
              >
                <rect x={-4.5} y={-4.5} width={9} height={9} rx={2.5} fill={accent} />
              </g>
            </g>
          ))}
          <g
            ref={(el) => {
              r.morphGroups[slot] = el;
            }}
            opacity={0}
          >
            <rect
              ref={(el) => {
                r.rawRects[slot] = el;
              }}
              x={-4}
              y={-4}
              width={8}
              height={8}
              rx={4}
              fill="var(--surface)"
              stroke="var(--text-secondary)"
              strokeWidth={1.25}
            />
            <rect
              ref={(el) => {
                r.morphDone[slot] = el;
              }}
              x={-4.5}
              y={-4.5}
              width={9}
              height={9}
              rx={2.5}
              fill={accent}
              opacity={0}
            />
          </g>
        </g>
      ))}
    </svg>
  );
}
