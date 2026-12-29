import { ChevronRight } from "lucide-react";
import type { Edge, Layout, ServiceNode, SpanNode } from "./geometry";
import type { ResolvedLabels, TraceService } from "./types";
export type Register = (key: string) => (el: Element | null) => void;
interface StageProps {
  layout: Layout;
  spans: SpanNode[];
  nodes: ServiceNode[];
  edges: Edge[];
  services: Map<string, TraceService>;
  slow?: SpanNode;
  labels: ResolvedLabels;
  rtl: boolean;
  register: Register;
  onHover: (service: string | null) => void;
}
const ACCENT = "var(--ot-accent)";
const DANGER = "var(--ot-danger)";
const MUTED = "var(--ot-muted)";
const HAIR = "var(--ot-hair)";
function ServiceIcon({ service }: { service?: TraceService }) {
  const icon = service?.icon;
  if (!icon) return null;
  if (typeof icon === "string") {
    if (/^(https?:|\/|\.)/.test(icon) || icon.endsWith(".svg")) {
      return <img src={icon} alt="" className="size-[14px]" draggable={false} />;
    }
    return (
      <svg viewBox="0 0 24 24" className="size-[14px]" aria-hidden="true">
        <path d={icon} fill={service?.color ?? "currentColor"} />
      </svg>
    );
  }
  return <>{icon}</>;
}
export function Stage({ layout, spans, nodes, edges, services, slow, labels, rtl, register, onHover }: StageProps) {
  const { width, bodyH, mobile, plotX, scale, dividerX, mapTop } = layout;
  const mx = (x: number) => (rtl ? width - x : x);
  const rectX = (x: number, w: number) => (rtl ? width - x - w : x);
  const anchor = rtl ? "end" : "start";
  const slowChipText = slow ? (mobile ? `${slow.duration} ms` : `${labels.slow} ${slow.duration} ms`) : "";
  const chipW = slowChipText.length * 6.7 + 24;
  return (
    <div className="relative" style={{ height: bodyH }}>
      <svg width={width} height={bodyH} viewBox={`0 0 ${width} ${bodyH}`} className="block" aria-hidden="true">
        {layout.map && !mobile && (
          <line x1={mx(dividerX)} y1={0} x2={mx(dividerX)} y2={bodyH} stroke="var(--border-subtle)" strokeWidth={1} />
        )}
        {layout.map && mobile && (
          <line x1={0} y1={mapTop} x2={width} y2={mapTop} stroke="var(--border-subtle)" strokeWidth={1} />
        )}
        {layout.ticks.map((tick) => {
          const x = plotX + tick * scale;
          return (
            <g key={tick}>
              <line x1={mx(x)} y1={28} x2={mx(x)} y2={mobile ? mapTop - 8 : bodyH - 13} stroke="var(--border-subtle)" strokeWidth={1} />
              <text
                x={mx(x)} y={22} fontSize={12} fill={MUTED}
                textAnchor={tick === 0 ? anchor : "middle"}
                direction="ltr" style={{ fontFamily: "var(--font-inter)", unicodeBidi: "isolate" }}
              >
                {tick === 0 ? "0" : layout.tickUnit ? `${tick} ms` : `${tick}`}
              </text>
            </g>
          );
        })}
        {spans.map((span) => (
          <rect
            key={`hover-${span.id}`} ref={register(`hoverrect-${span.row}`)}
            x={mobile ? 6 : 13} y={layout.rowY(span.row) - (mobile ? 3 : 1)}
            width={mobile ? width - 12 : dividerX - 25} height={mobile ? 42 : 28} rx={8}
            fill="color-mix(in oklab, var(--ot-accent) 8%, var(--surface))" opacity={0}
          />
        ))}
        {spans.map((span) => {
          const barX = plotX + span.start * scale;
          const barW = span.duration * scale;
          const y = layout.barY(span.row);
          const parent = spans.find((p) => p.id === span.parent);
          const treeX = (mobile ? 9 : 23) + 14 * (span.depth - 1);
          return (
            <g key={span.id} ref={register(`row-${span.row}`)}>
              {parent && !mobile && (
                <path
                  d={`M${mx(treeX)} ${layout.barY(parent.row) + 6} V${y - 4} Q${mx(treeX)} ${y} ${mx(treeX + (rtl ? -4 : 4))} ${y} H${mx(treeX + 8)}`}
                  fill="none" stroke={HAIR} strokeWidth={1}
                />
              )}
              <rect ref={register(`bar-${span.row}`)} x={rectX(barX, barW)} y={y} width={barW} height={10} rx={5} fill="var(--ot-bar)" />
              <rect ref={register(`accent-${span.row}`)} x={rectX(barX, barW)} y={y} width={barW} height={10} rx={5} fill={ACCENT} opacity={0} />
              {span.error && (
                <rect ref={register(`errorbar-${span.row}`)} x={rectX(barX, barW)} y={y} width={barW} height={10} rx={5} fill={DANGER} opacity={0} />
              )}
              <text
                ref={register(`label-${span.row}`)}
                x={mobile ? mx(width - 14) : mx(barX + barW + 8)}
                y={(mobile ? layout.rowY(span.row) : y) + 10}
                fontSize={12} fill={MUTED} textAnchor={mobile ? (rtl ? "start" : "end") : anchor}
                direction="ltr" style={{ fontFamily: "var(--font-inter)", fontVariantNumeric: "tabular-nums", unicodeBidi: "isolate" }}
              >
                {span.duration} ms
              </text>
            </g>
          );
        })}
        {slow && (
          <g
            ref={register("chip")} opacity={0}
            style={{ transformBox: "fill-box", transformOrigin: "center" }}
          >
            {(() => {
              const barX = plotX + slow.start * scale;
              const cx = mobile ? width - 14 - chipW : Math.max(barX, Math.min(barX + slow.duration * scale - chipW - 4, dividerX - chipW - 16));
              const cy = mobile ? layout.rowY(slow.row) - 1 : layout.barY(slow.row) - 5;
              return (
                <>
                  <rect
                    x={rectX(cx, chipW)} y={cy} width={chipW} height={20} rx={10}
                    fill={mobile ? "color-mix(in oklab, var(--ot-accent) 10%, var(--surface))" : ACCENT}
                    stroke={mobile ? "color-mix(in oklab, var(--ot-accent) 35%, transparent)" : "none"}
                  />
                  <text
                    x={mx(cx + chipW / 2)} y={cy + 14} fontSize={12} fontWeight={500}
                    fill={mobile ? ACCENT : "var(--control-thumb)"} textAnchor="middle"
                    direction="ltr" style={{ fontFamily: "var(--font-inter)", fontVariantNumeric: "tabular-nums", unicodeBidi: "isolate" }}
                  >
                    {slowChipText}
                  </text>
                </>
              );
            })()}
          </g>
        )}
        {spans.filter((s) => s.error).map((span) => {
          const text = typeof span.error === "string" ? span.error : labels.error;
          const w = text.length * 7.2 + 30;
          const barEnd = plotX + (span.start + span.duration) * scale;
          const cx = mobile ? width - 14 - w : barEnd + 6;
          const cy = mobile ? layout.rowY(span.row) - 1 : layout.barY(span.row) - 5;
          return (
            <g key={`badge-${span.id}`} ref={register("badge")} opacity={0} style={{ transformBox: "fill-box", transformOrigin: "center" }}>
              <rect
                x={rectX(cx, w)} y={cy} width={w} height={20} rx={10}
                fill="color-mix(in oklab, var(--ot-danger) 8%, var(--surface))"
                stroke="color-mix(in oklab, var(--ot-danger) 38%, transparent)"
              />
              <circle cx={mx(cx + 11)} cy={cy + 10} r={3} fill={DANGER} />
              <text
                x={mx(cx + 19)} y={cy + 14} fontSize={12} fontWeight={500} fill={DANGER} textAnchor={anchor}
                direction="ltr" style={{ fontFamily: "var(--font-inter)", fontVariantNumeric: "tabular-nums", unicodeBidi: "isolate" }}
              >
                {text}
              </text>
            </g>
          );
        })}
        <g ref={register("playhead")} opacity={0}>
          <line x1={mx(plotX)} y1={29} x2={mx(plotX)} y2={mobile ? mapTop - 8 : bodyH - 13} stroke={ACCENT} strokeWidth={1.25} />
          <circle cx={mx(plotX)} cy={26} r={3} fill={ACCENT} />
        </g>
        {layout.map && edges.map((edge, i) => {
          const d = rtl
            ? edge.points.map((p, j) => `${j === 0 ? "M" : "L"}${(width - p.x).toFixed(1)} ${p.y.toFixed(1)}`).join(" ")
            : edge.d;
          return (
            <g key={`${edge.from}-${edge.to}`}>
              <path ref={register(`edge-base-${i}`)} d={d} fill="none" stroke={HAIR} strokeWidth={1.25} />
              <path ref={register(`edge-draw-${i}`)} d={d} fill="none" stroke={ACCENT} strokeWidth={1.5} opacity={0} strokeLinecap="round" />
              <circle ref={register(`packet-${i}`)} r={3.5} fill={ACCENT} opacity={0} />
            </g>
          );
        })}
        {layout.map && nodes.map((node) => (
          <g key={node.id} ref={register(`node-${node.id}`)}>
            <circle cx={mx(node.x)} cy={node.y} r={mobile ? 12 : 13} fill="var(--surface)" stroke={HAIR} strokeWidth={1.25} />
            <g ref={register(`node-ring-${node.id}`)} opacity={0}>
              <circle
                cx={mx(node.x)} cy={node.y} r={mobile ? 12 : 13}
                fill="color-mix(in oklab, var(--ot-accent) 9%, var(--surface))"
                stroke={ACCENT} strokeWidth={1.5}
              />
            </g>
            <foreignObject x={mx(node.x) - 7} y={node.y - 7} width={14} height={14}>
              <span className="flex size-[14px] items-center justify-center text-secondary">
                <ServiceIcon service={services.get(node.id)} />
              </span>
            </foreignObject>
            <text
              x={mx(node.x)} y={node.y + (mobile ? 28 : 29)} fontSize={12} fill="var(--text-secondary)"
              textAnchor="middle" direction="ltr" style={{ fontFamily: "var(--font-inter)", unicodeBidi: "isolate" }}
            >
              {node.label}
            </text>
            {node.error && (
              <g ref={register(`errdot-${node.id}`)} opacity={0} style={{ transformBox: "fill-box", transformOrigin: "center" }}>
                <circle cx={mx(node.x + 9.4)} cy={node.y - 9.4} r={5} fill="var(--surface)" />
                <circle cx={mx(node.x + 9.4)} cy={node.y - 9.4} r={3.25} fill={DANGER} />
              </g>
            )}
          </g>
        ))}
      </svg>
      {spans.map((span) => (
        <div
          key={`hit-row-${span.id}`}
          className="absolute"
          style={{
            top: layout.rowY(span.row) - (mobile ? 3 : 1),
            insetInlineStart: mobile ? 6 : 13,
            width: mobile ? width - 12 : dividerX - 25,
            height: mobile ? 42 : 28,
          }}
          onPointerEnter={(e) => { if (e.pointerType === "mouse") onHover(span.service); }}
          onPointerLeave={() => onHover(null)}
        />
      ))}
      {spans.map((span) => (
        <div
          key={`name-${span.id}`}
          ref={register(`name-${span.row}`)}
          className="absolute flex items-center gap-[7px]"
          style={{
            top: layout.rowY(span.row) - (mobile ? 4 : 1),
            insetInlineStart: (mobile ? 14 : 20) + 14 * span.depth,
            height: mobile ? 22 : 30,
          }}
          onPointerEnter={(e) => { if (e.pointerType === "mouse") onHover(span.service); }}
          onPointerLeave={() => onHover(null)}
        >
          <ChevronRight className="size-[14px] shrink-0 text-[var(--ot-muted)] rtl:-scale-x-100" aria-hidden="true" />
          <bdi dir="ltr" className="font-mono text-xs whitespace-nowrap text-secondary">
            {span.name}
          </bdi>
        </div>
      ))}
      {layout.map && nodes.map((node) => (
        <div
          key={`hit-${node.id}`}
          className="absolute size-11"
          style={{ top: node.y - 22, insetInlineStart: node.x - 22 }}
          onPointerEnter={(e) => { if (e.pointerType === "mouse") onHover(node.id); }}
          onPointerLeave={() => onHover(null)}
        />
      ))}
    </div>
  );
}
