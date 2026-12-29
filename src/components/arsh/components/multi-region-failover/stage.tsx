"use client";

import type { ReactNode } from "react";
import { CloudflareLogo } from "../../lib/brand-icons";
import { cubeCenters, floorPath, routePath, slabPoints, type Layout, type Platform } from "./geometry";
import type { FailoverNodeId, ResolvedNode } from "./types";

export interface StageRefs {
  packets: (SVGCircleElement | null)[]; shadows: (SVGEllipseElement | null)[];
  devices: (SVGCircleElement | null)[];
  cubes: Record<"primary" | "secondary", (SVGGElement | null)[]>;
  edges: Record<"inbound" | "primary" | "secondary", SVGPathElement | null>;
  dialA: SVGPathElement | null; dialB: SVGPathElement | null;
  probe: SVGCircleElement | null; msg: HTMLSpanElement | null;
  statuses: Partial<Record<FailoverNodeId, HTMLSpanElement | null>>;
  statusText: Partial<Record<FailoverNodeId, HTMLSpanElement | null>>;
  metrics: Partial<Record<"primary" | "secondary", HTMLSpanElement | null>>;
  splitPct: (HTMLSpanElement | null)[];
  barA: HTMLSpanElement | null; barB: HTMLSpanElement | null;
  scrubFills: (HTMLSpanElement | null)[]; caption: HTMLDivElement | null;
}

export function emptyRefs(): StageRefs {
  return {
    packets: [], shadows: [], devices: [], cubes: { primary: [], secondary: [] },
    edges: { inbound: null, primary: null, secondary: null },
    dialA: null, dialB: null, probe: null, msg: null, statuses: {},
    statusText: {}, metrics: {}, splitPct: [], barA: null, barB: null,
    scrubFills: [], caption: null,
  };
}

const FACE = "[vector-effect:non-scaling-stroke] stroke-[var(--mrf-face-stroke)]";
const TOP = `${FACE} fill-[var(--mrf-face-top)]`;
const LEFT = `${FACE} fill-[var(--mrf-face-left)]`;
const RIGHT = `${FACE} fill-[var(--mrf-face-right)]`;

function Slab({ p }: { p: Platform }) {
  const s = slabPoints(p);
  return (
    <>
      <polygon points={s.left} className={LEFT} />
      <polygon points={s.right} className={RIGHT} />
      <polygon points={s.top} className={TOP} />
    </>
  );
}

function Cube({ cx, cy, layout, refCb }: {
  cx: number; cy: number; layout: Layout; refCb: (el: SVGGElement | null) => void;
}) {
  const s = slabPoints({ cx, cy, rx: layout.cubeRx, ry: layout.cubeRy, th: layout.cubeH });
  return (
    <g ref={refCb} data-state="up" className="group">
      <polygon points={s.left}
        className={`${LEFT} group-data-[state=down]:fill-[color-mix(in_oklab,var(--mrf-red)_10%,var(--mrf-face-left))] group-data-[state=down]:stroke-[color-mix(in_oklab,var(--mrf-red)_38%,var(--mrf-face-stroke))]`} />
      <polygon points={s.right}
        className={`${RIGHT} group-data-[state=down]:fill-[color-mix(in_oklab,var(--mrf-red)_13%,var(--mrf-face-right))] group-data-[state=down]:stroke-[color-mix(in_oklab,var(--mrf-red)_38%,var(--mrf-face-stroke))]`} />
      <polygon points={s.top}
        className={`${FACE} fill-[color-mix(in_oklab,var(--mrf-accent)_calc(var(--load,0)*16%_+_var(--hit,0)*42%),var(--mrf-face-top))] stroke-[color-mix(in_oklab,var(--mrf-accent)_calc(var(--hit,0)*38%),var(--mrf-face-stroke))] group-data-[state=down]:fill-[color-mix(in_oklab,var(--mrf-red)_16%,var(--mrf-face-top))] group-data-[state=down]:stroke-[color-mix(in_oklab,var(--mrf-red)_55%,var(--mrf-face-stroke))]`} />
    </g>
  );
}

const TONE_CLASS = [
  "text-[var(--mrf-accent-text)] bg-[color-mix(in_oklab,var(--mrf-accent)_9%,var(--surface))] border-[color-mix(in_oklab,var(--mrf-accent)_20%,var(--surface))]",
  "data-[tone=green]:text-[var(--mrf-green)] data-[tone=green]:bg-[color-mix(in_oklab,var(--mrf-green)_9%,var(--surface))] data-[tone=green]:border-[color-mix(in_oklab,var(--mrf-green)_20%,var(--surface))]",
  "data-[tone=amber]:text-[var(--mrf-amber)] data-[tone=amber]:bg-[color-mix(in_oklab,var(--mrf-amber)_10%,var(--surface))] data-[tone=amber]:border-[color-mix(in_oklab,var(--mrf-amber)_22%,var(--surface))]",
  "data-[tone=red]:text-[var(--mrf-red)] data-[tone=red]:bg-[color-mix(in_oklab,var(--mrf-red)_9%,var(--surface))] data-[tone=red]:border-[color-mix(in_oklab,var(--mrf-red)_20%,var(--surface))]",
].join(" ");

export function StatusChip({ tone, text, chipRef, textRef }: {
  tone: string; text: string;
  chipRef: (el: HTMLSpanElement | null) => void; textRef: (el: HTMLSpanElement | null) => void;
}) {
  return (
    <span ref={chipRef} data-tone={tone}
      className={`inline-flex items-center whitespace-nowrap rounded-full border px-2 py-0.5 text-xs leading-4 font-medium ${TONE_CLASS}`}>
      <span ref={textRef}><bdi dir="ltr">{text}</bdi></span>
    </span>
  );
}

function Mark({ node }: { node: ResolvedNode }) {
  const icon = node.icon;
  if (icon === undefined && node.id !== "balancer") return null;
  let content: ReactNode;
  if (icon === undefined) {
    content = (
      <span dir="ltr" className="flex h-3.5 w-3.5 items-center overflow-hidden" aria-hidden="true">
        <CloudflareLogo size={43} className="max-w-none shrink-0" />
      </span>
    );
  } else if (typeof icon === "string" && /^(https?:|data:|\/)/.test(icon)) {
    content = <img src={icon} alt="" className="size-3.5" aria-hidden="true" />;
  } else if (typeof icon === "string") {
    content = (
      <svg viewBox="0 0 24 24" className="size-3.5" aria-hidden="true"
        style={node.color ? { color: node.color } : undefined}>
        <path d={icon} fill="currentColor" />
      </svg>
    );
  } else content = icon;
  return <span className="flex shrink-0 items-center">{content}</span>;
}

interface StageProps {
  layout: Layout; nodes: Record<FailoverNodeId, ResolvedNode>; refs: StageRefs;
  flip: boolean; hovered: FailoverNodeId | null;
  onHover: (id: FailoverNodeId | null) => void;
}

export function Stage({ layout, nodes, refs, flip, hovered, onHover }: StageProps) {
  const dim = (id: FailoverNodeId) => (hovered && hovered !== id ? 0.35 : 1);
  const nodeG = (id: FailoverNodeId, p: Platform, children?: ReactNode) => (
    <g opacity={dim(id)} className="transition-opacity duration-300"
      onMouseEnter={() => onHover(id)} onMouseLeave={() => onHover(null)}>
      <Slab p={p} />
      {children}
      <polygon points={slabPoints(p).hit} fill="transparent" />
    </g>
  );
  const region = (id: "primary" | "secondary") => {
    const p = layout[id];
    return nodeG(id, p, cubeCenters(layout, p).map((c, i) => (
      <Cube key={i} cx={c.x} cy={c.y} layout={layout}
        refCb={(el) => { refs.cubes[id][i] = el; }} />
    )));
  };
  const dialRx = layout.block.rx * 0.62;
  const dial = `M${layout.block.cx} ${layout.block.cy - dialRx / 2} A${dialRx} ${dialRx / 2} 0 0 1 ${layout.block.cx} ${layout.block.cy + dialRx / 2} A${dialRx} ${dialRx / 2} 0 0 1 ${layout.block.cx} ${layout.block.cy - dialRx / 2}`;
  const u = layout.users;
  const devices = [
    { x: u.cx, y: u.cy - u.ry * 0.4 }, { x: u.cx + u.rx * 0.4, y: u.cy },
    { x: u.cx - u.rx * 0.4, y: u.cy }, { x: u.cx, y: u.cy + u.ry * 0.4 },
  ];
  const edgeClass = "fill-none [vector-effect:non-scaling-stroke] stroke-[color-mix(in_oklab,var(--mrf-red)_calc(var(--err,0)*85%),color-mix(in_oklab,var(--mrf-accent)_calc(15%_+_var(--lit,1)*42%),var(--border)))]";
  return (
    <div className="relative w-full" style={{ aspectRatio: `${layout.w} / ${layout.h}` }}>
      <svg viewBox={`0 0 ${layout.w} ${layout.h}`} className="absolute inset-0 h-full w-full"
        preserveAspectRatio="xMidYMid meet" aria-hidden="true">
        <g transform={flip ? `translate(${layout.w} 0) scale(-1 1)` : undefined}>
          {(["inbound", "primary", "secondary"] as const).map((k) => (
            <path key={`f-${k}`} d={floorPath(layout.routes[k])} fill="none"
              strokeDasharray="0.1 7" strokeLinecap="round" strokeWidth={1.2}
              className="stroke-[var(--border)]" opacity={0.55} />
          ))}
          {Array.from({ length: 15 }, (_, i) => (
            <ellipse key={`s-${i}`} ref={(el) => { refs.shadows[i] = el; }}
              rx={4.5} ry={2.25} opacity={0} className="fill-[var(--foreground)]" />
          ))}
          {(["inbound", "primary", "secondary"] as const).map((k) => (
            <path key={k} ref={(el) => { refs.edges[k] = el; }}
              d={routePath(layout.routes[k])} className={edgeClass} />
          ))}
          {region("primary")}
          {nodeG("users", layout.users, devices.map((d, i) => (
            <g key={i}>
              <ellipse cx={d.x} cy={d.y} rx={layout.users.rx * 0.1} ry={layout.users.rx * 0.05}
                className={`${FACE} fill-[var(--surface-muted)]`} />
              <circle ref={(el) => { refs.devices[i] = el; }} cx={d.x} cy={d.y}
                r={layout.users.rx * 0.05} fillOpacity={0}
                className="fill-[var(--mrf-accent)]" />
            </g>
          )))}
          {nodeG("balancer", layout.balancer, (
            <>
              <Slab p={layout.block} />
              <path d={dial} fill="none" strokeWidth={2.5} className="[vector-effect:non-scaling-stroke] stroke-[var(--border)]" />
              <path ref={(el) => { refs.dialB = el; }} d={dial} fill="none" strokeWidth={2.5}
                pathLength={1000} strokeDasharray="500 1000" strokeDashoffset={-500}
                className="[vector-effect:non-scaling-stroke] stroke-[color-mix(in_oklab,var(--mrf-accent)_38%,var(--border))]" />
              <path ref={(el) => { refs.dialA = el; }} d={dial} fill="none" strokeWidth={2.5}
                pathLength={1000} strokeDasharray="500 1000"
                className="[vector-effect:non-scaling-stroke] stroke-[var(--mrf-accent)]" />
            </>
          ))}
          {region("secondary")}
          {Array.from({ length: 15 }, (_, i) => (
            <circle key={`p-${i}`} ref={(el) => { refs.packets[i] = el; }} r={4} opacity={0}
              strokeWidth={1.5}
              className="[vector-effect:non-scaling-stroke] fill-[color-mix(in_oklab,var(--mrf-red)_calc(var(--err,0)*100%),var(--mrf-accent))] stroke-[var(--surface)]" />
          ))}
          <circle ref={(el) => { refs.probe = el; }} r={4.5} opacity={0} strokeWidth={1.5}
            className="[vector-effect:non-scaling-stroke] fill-[var(--surface)] stroke-[var(--text-secondary)]" />
        </g>
      </svg>
      {(Object.keys(nodes) as FailoverNodeId[]).map((id) => {
        const node = nodes[id];
        const pos = layout.labels[id];
        const tag = layout.tags[id];
        return (
          <div key={id}>
            <span aria-hidden="true"
              className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--foreground)] px-2 py-[3px] text-xs leading-[14.5px] font-medium whitespace-nowrap text-[var(--background)] transition-opacity duration-300"
              style={{ left: `${flip ? 100 - tag.x : tag.x}%`, top: `${tag.y}%`, opacity: hovered === id ? 1 : 0 }}>
              <bdi dir="ltr">{node.detail}</bdi>
            </span>
            <div className="absolute flex flex-col items-center transition-opacity duration-300"
              style={{
                left: `${flip ? 100 - pos.x : pos.x}%`, top: `${pos.y}%`, opacity: dim(id),
                transform: `translate(-50%, ${pos.above ? "-100%" : "0"})`,
              }}>
              <span className="flex items-center gap-1.5 text-[13px] leading-[18.85px] font-medium whitespace-nowrap text-foreground">
                <Mark node={node} />
                <bdi dir="ltr">{node.label}</bdi>
              </span>
              <span className="font-mono text-xs leading-[18px] whitespace-nowrap text-[var(--text-muted)] [@container_(min-width:640px)_and_(max-width:760px)]:hidden"><bdi dir="ltr">{node.meta}</bdi></span>
              <span className="mt-1">
                <StatusChip tone="blue" text=""
                  chipRef={(el) => { refs.statuses[id] = el; }}
                  textRef={(el) => { refs.statusText[id] = el; }} />
              </span>
              {(id === "primary" || id === "secondary") && (
                <span ref={(el) => { refs.metrics[id] = el; }}
                  className="mt-1 text-center text-xs leading-[18px] whitespace-nowrap text-secondary">
                  <bdi dir="ltr" />
                </span>
              )}
              {id === "balancer" && (
                <>
                  <span className="relative mt-2 block h-1 w-[184px] rounded-[2px] bg-[var(--border)] dark:bg-[var(--surface-muted)]">
                    <span ref={(el) => { refs.barA = el; }}
                      className="absolute inset-y-0 start-0 rounded-[2px] bg-[var(--mrf-accent)]" />
                    <span ref={(el) => { refs.barB = el; }}
                      className="absolute inset-y-0 end-0 rounded-[2px] bg-[color-mix(in_oklab,var(--mrf-accent)_38%,var(--border))]" />
                  </span>
                  <span className="mt-1 flex w-[184px] items-baseline justify-between text-xs leading-[16.8px]">
                    {(["primary", "secondary"] as const).map((r, i) => (
                      <span key={r} className="flex items-baseline gap-1">
                        <span className="text-[var(--text-muted)]"><bdi dir="ltr">{nodes[r].label}</bdi></span>
                        <span ref={(el) => { refs.splitPct[i] = el; }} className="min-w-8 text-end font-medium text-foreground @max-[640px]:min-w-0"><bdi dir="ltr" /></span>
                      </span>
                    ))}
                  </span>
                </>
              )}
            </div>
          </div>
        );
      })}
      <span ref={(el) => { refs.msg = el; }} aria-hidden="true"
        className="pointer-events-none absolute z-10 rounded-full border border-[var(--border)] bg-surface px-[7px] py-px font-mono text-xs leading-[14px] whitespace-nowrap text-secondary opacity-0">
        <bdi dir="ltr" />
      </span>
    </div>
  );
}
