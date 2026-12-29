import type { ReactNode } from "react";
import { CloudflareLogo } from "../../lib/brand-icons";
import { motionTokens } from "../../lib/motion-tokens";
import { routePath, slabPoints, type Layout, type Slab } from "./geometry";
import type { DnsNodeId, ResolvedNode } from "./types";
import type { Ctx } from "./timeline";

export interface StageRefs {
  lit: Record<string, SVGPathElement | null>;
  trails: (SVGPathElement | null)[];
  dots: (SVGCircleElement | null)[];
  shadows: (SVGEllipseElement | null)[];
  chip: HTMLDivElement | null;
  statuses: Record<string, HTMLDivElement | null>;
  statusText: Record<string, HTMLSpanElement | null>;
  record: HTMLDivElement | null;
  ttlText: HTMLSpanElement | null;
  ring: SVGPathElement | null;
  pageLines: SVGGElement | null;
  pageDot: SVGCircleElement | null;
  leds: Record<string, SVGCircleElement | null>;
  scrubFills: (HTMLSpanElement | null)[];
  stageBox: HTMLDivElement | null;
}

export const emptyRefs = (): StageRefs => ({
  lit: {}, trails: [null, null], dots: [null, null], shadows: [null, null],
  chip: null, statuses: {}, statusText: {}, record: null, ttlText: null,
  ring: null, pageLines: null, pageDot: null,
  leds: {}, scrubFills: [], stageBox: null,
});

const NODE_IDS: DnsNodeId[] = ["browser", "resolver", "root", "tld", "authoritative"]; const ROUTE_IDS = ["ask", "root", "tld", "auth"] as const;

function Mark({ icon, color }: { icon?: string | ReactNode; color?: string }) {
  if (!icon) return null;
  if (typeof icon === "string") {
    if (/^(https?:|data:|\/)/.test(icon))
      return <img src={icon} alt="" className="size-4 shrink-0" />;
    return <svg viewBox="0 0 24 24" className="size-4 shrink-0" aria-hidden="true"
      fill={color ?? "currentColor"}><path d={icon} /></svg>;
  }
  return <span className="inline-flex size-4 shrink-0 items-center justify-center" style={{ color }}>{icon}</span>;
}

// Default resolver is Cloudflare's 1.1.1.1: real cloud glyph cropped from the
// library wordmark (512x76, cloud x 0-165); physical left anchor for the crop.
function CloudflareMark() {
  return <span aria-hidden="true" className="relative inline-block h-2 w-[17px] shrink-0 overflow-hidden">
    <span className="absolute top-1/2 -translate-y-1/2" style={{ left: 0 }}>
      <CloudflareLogo size={53} className="max-w-none" /></span></span>;
}

function SlabShape({ slab, refs, id }: { slab: Slab; refs: StageRefs; id: DnsNodeId }) {
  const p = slabPoints(slab);
  const stroke = "color-mix(in oklab, var(--foreground) 16%, var(--surface))";
  return (
    <g>
      <polygon points={p.left} fill="color-mix(in oklab, var(--surface) 96%, var(--foreground))"
        stroke={stroke} strokeWidth={1} vectorEffect="non-scaling-stroke" />
      <polygon points={p.right} fill="color-mix(in oklab, var(--surface) 92%, var(--foreground))"
        stroke={stroke} strokeWidth={1} vectorEffect="non-scaling-stroke" />
      <polygon points={p.top} fill="var(--surface)" stroke={stroke}
        strokeWidth={1} vectorEffect="non-scaling-stroke" />
      {id !== "browser" && id !== "resolver" && (
        <>
          {[0.38, 0.68].map((f) => (
            <g key={f} stroke="var(--border)" strokeWidth={1} vectorEffect="non-scaling-stroke">
              <line x1={slab.cx - slab.hw} y1={slab.cy + slab.depth * f}
                x2={slab.cx} y2={slab.cy + slab.hh + slab.depth * f} />
              <line x1={slab.cx} y1={slab.cy + slab.hh + slab.depth * f}
                x2={slab.cx + slab.hw} y2={slab.cy + slab.depth * f} />
            </g>
          ))}
          <circle cx={slab.cx + slab.hw * 0.8} cy={slab.cy + slab.depth * 0.72} r={2.4}
            fill="var(--surface)" stroke={stroke} vectorEffect="non-scaling-stroke" />
          <circle ref={(el) => { refs.leds[id] = el; }}
            cx={slab.cx + slab.hw * 0.8} cy={slab.cy + slab.depth * 0.72} r={2.4}
            fill="var(--dns-accent)" opacity={0} />
        </>
      )}
      <ellipse cx={slab.cx} cy={slab.cy} rx={4.5} ry={2.3} fill="var(--surface)"
        stroke={stroke} vectorEffect="non-scaling-stroke" />
      <ellipse cx={slab.cx} cy={slab.cy} rx={2} ry={1} fill="var(--dns-accent)" opacity={0.55} />
    </g>
  );
}

function BrowserPage({ slab, refs }: { slab: Slab; refs: StageRefs }) {
  const s = slab.hw / 74;
  const lines: [number, number, number][] = [
    [-19.2, 7.4, 0.74], [-29.6, 12.6, 0.62], [-39.9, 17.8, 0.52], [-50.3, 23, 0.4],
  ];
  return (
    <g>
      <path d={`M${slab.cx - 4.4 * s} ${slab.cy - 27.4 * s} L${slab.cx + 54.8 * s} ${slab.cy + 2.2 * s}`}
        stroke="var(--border)" strokeWidth={5 * s} strokeLinecap="round" fill="none" />
      <circle cx={slab.cx} cy={slab.cy - 25.2 * s} r={1.8 * s}
        fill="color-mix(in oklab, var(--foreground) 55%, transparent)" />
      <circle ref={(el) => { refs.pageDot = el; }} cx={slab.cx} cy={slab.cy - 25.2 * s}
        r={1.8 * s} fill="oklch(from var(--tone-green) calc(l + 0.02) calc(c * 1.3) 150)" opacity={0} />
      {lines.map(([dx, dy, len], i) => (
        <path key={i}
          d={`M${slab.cx + dx * s} ${slab.cy + (dy - 27.4) * s} L${slab.cx + (dx + 74 * len) * s} ${slab.cy + (dy - 27.4 + 37 * len) * s}`}
          stroke="color-mix(in oklab, var(--foreground) 7%, var(--surface))"
          strokeWidth={3 * s} strokeLinecap="round" fill="none" />
      ))}
      <g ref={(el) => { refs.pageLines = el; }} opacity={0}>
        {lines.map(([dx, dy, len], i) => (
          <path key={i}
            d={`M${slab.cx + dx * s} ${slab.cy + (dy - 27.4) * s} L${slab.cx + (dx + 74 * len) * s} ${slab.cy + (dy - 27.4 + 37 * len) * s}`}
            stroke="color-mix(in oklab, var(--foreground) 62%, transparent)"
            strokeWidth={3 * s} strokeLinecap="round" fill="none" />
        ))}
      </g>
    </g>
  );
}

interface StageProps {
  layout: Layout;
  nodes: Record<DnsNodeId, ResolvedNode>;
  ctx: Ctx;
  refs: StageRefs;
  flip: boolean;
  hovered: DnsNodeId | null;
  onHover: (id: DnsNodeId | null) => void;
}

export function Stage({ layout, nodes, ctx, refs, flip, hovered, onHover }: StageProps) {
  const res = layout.slabs.resolver;
  const tier: Slab = { cx: res.cx, cy: res.cy - res.hh * 0.29, hw: res.hw * 0.58, hh: res.hh * 0.58, depth: res.depth * 0.6 };
  const ringRx = tier.hw * 0.64, ringRy = ringRx / 2;
  const ringD = `M${tier.cx} ${tier.cy - ringRy} A${ringRx} ${ringRy} 0 1 1 ${tier.cx} ${tier.cy + ringRy} A${ringRx} ${ringRy} 0 1 1 ${tier.cx} ${tier.cy - ringRy}`;
  const lx = (x: number) => (flip ? 100 - x : x);
  return (
    <div ref={(el) => { refs.stageBox = el; }} className="relative w-full"
      style={{ aspectRatio: `${layout.w} / ${layout.h}` }} aria-hidden="true">
      <svg viewBox={`0 0 ${layout.w} ${layout.h}`} className="absolute inset-0 h-full w-full"
        style={flip ? { transform: "scaleX(-1)" } : undefined} aria-hidden="true">
        {ROUTE_IDS.map((id) => {
          const r = layout.routes[id];
          return (
            <path key={`floor-${id}`} d={`M${r.floorFrom.x} ${r.floorFrom.y} L${r.floorTo.x} ${r.floorTo.y}`}
              stroke="var(--border)" strokeWidth={1} strokeDasharray="2 4" fill="none"
              vectorEffect="non-scaling-stroke" />
          );
        })}
        {[0, 1].map((i) => (
          <ellipse key={`shadow-${i}`} ref={(el) => { refs.shadows[i] = el; }}
            rx={9} ry={3.4} fill="var(--foreground)" opacity={0} />
        ))}
        {NODE_IDS.map((id) => (
          <SlabShape key={id} id={id} slab={layout.slabs[id]} refs={refs} />
        ))}
        <BrowserPage slab={layout.slabs.browser} refs={refs} />
        <SlabShape id="resolver" slab={tier} refs={refs} />
        <path d={ringD} fill="none" stroke="var(--border)" strokeWidth={2}
          vectorEffect="non-scaling-stroke" />
        <path ref={(el) => { refs.ring = el; }} d={ringD} fill="none"
          stroke="var(--dns-accent)" strokeWidth={2} strokeLinecap="round"
          pathLength={100} strokeDasharray="0 100" vectorEffect="non-scaling-stroke" opacity={0} />
        {ROUTE_IDS.map((id) => (
          <path key={`base-${id}`} d={routePath(layout.routes[id])} fill="none"
            stroke="color-mix(in oklab, var(--foreground) 18%, var(--surface))"
            strokeWidth={1} vectorEffect="non-scaling-stroke" />
        ))}
        {ROUTE_IDS.map((id) => (
          <path key={`lit-${id}`} ref={(el) => { refs.lit[id] = el; }}
            d={routePath(layout.routes[id])} fill="none" stroke="var(--dns-accent)"
            strokeWidth={1} vectorEffect="non-scaling-stroke" opacity={0} />
        ))}
        {[0, 1].map((i) => (
          <path key={`trail-${i}`} ref={(el) => { refs.trails[i] = el; }} fill="none"
            stroke="var(--dns-accent)" strokeWidth={2} strokeLinecap="round"
            pathLength={100} strokeDasharray="0 100" vectorEffect="non-scaling-stroke" opacity={0} />
        ))}
        {[0, 1].map((i) => (
          <circle key={`dot-${i}`} ref={(el) => { refs.dots[i] = el; }} r={4.5}
            fill="var(--dns-accent)" stroke="var(--surface)" strokeWidth={1.5} opacity={0} />
        ))}
        {NODE_IDS.map((id) => (
          <polygon key={`hit-${id}`} points={slabPoints(layout.slabs[id]).outline}
            fill="transparent" onMouseEnter={() => onHover(id)} onMouseLeave={() => onHover(null)} />
        ))}
      </svg>

      {NODE_IDS.map((id) => {
        const node = nodes[id];
        const pos = layout.labels[id];
        return (
          <div key={id} className="absolute flex -translate-x-1/2 flex-col items-center text-center"
            style={{
              left: `${lx(pos.x)}%`, top: `${pos.y}%`,
              transform: `translate(-50%, ${pos.above ? "-100%" : "0"})`,
            }}
            onMouseEnter={() => onHover(id)} onMouseLeave={() => onHover(null)}>
            <div className="flex items-center gap-1.5 text-[13px] leading-[19px] font-medium whitespace-nowrap text-foreground">
              {node.icon ? <Mark icon={node.icon} color={node.color} />
                : id === "resolver" ? <CloudflareMark /> : null}
              <span>{node.label}</span>
            </div>
            <div dir="ltr" className="font-mono text-xs leading-[18px] whitespace-nowrap text-secondary">
              {node.meta}
            </div>
            <div ref={(el) => { refs.statuses[id] = el; }} data-tone="accent"
              className="mt-1.5 flex items-center gap-1.5 rounded-full px-2.5 py-[3px] text-xs leading-4 font-medium whitespace-nowrap opacity-0 data-[tone=accent]:bg-[color-mix(in_oklab,var(--dns-accent)_10%,transparent)] data-[tone=accent]:text-foreground/70 data-[tone=green]:bg-[color-mix(in_oklab,var(--tone-green)_10%,transparent)] data-[tone=green]:text-foreground/70">
              <span className="size-[5px] rounded-full bg-current opacity-60" />
              <span ref={(el) => { refs.statusText[id] = el; }} dir="ltr" />
            </div>
          </div>
        );
      })}

      {NODE_IDS.map((id) => {
        const slab = layout.slabs[id];
        return (
          <div key={`tag-${id}`} aria-hidden="true"
            className="pointer-events-none absolute z-10 rounded-full bg-foreground px-2.5 py-1 text-xs leading-[15px] font-medium whitespace-nowrap text-background shadow-[var(--shadow-raised)] transition-opacity"
            style={{
              left: `${lx(slab.cx / layout.w * 100)}%`,
              top: `${(slab.cy - slab.hh) / layout.h * 100}%`,
              transform: "translate(-50%, -150%)",
              opacity: hovered === id ? 1 : 0,
              transitionDuration: `${motionTokens.duration.fast * 1000}ms`,
            }}>
            <bdi dir="ltr">{nodes[id].detail}</bdi>
          </div>
        );
      })}

      <div ref={(el) => { refs.record = el; }}
        className="absolute -translate-x-1/2 rounded-xl border border-border-subtle bg-surface px-3 py-2 opacity-0 shadow-[var(--shadow-resting)]"
        style={{ left: `${lx(layout.record.x)}%`, top: `${layout.record.y}%` }}>
        <div dir="ltr" className="font-mono text-xs leading-[18px] whitespace-nowrap text-secondary">
          {ctx.domain}
        </div>
        <div dir="ltr" className="flex items-baseline gap-2 font-mono text-xs leading-[18px] whitespace-nowrap text-foreground">
          <span>A&nbsp;&nbsp;{ctx.address}</span>
          <span ref={(el) => { refs.ttlText = el; }}
            className="font-sans font-medium text-[var(--dns-accent)]" />
        </div>
      </div>

      <div ref={(el) => { refs.chip = el; }} dir="ltr"
        className="pointer-events-none absolute z-10 -translate-x-1/2 rounded-full border border-border-subtle bg-surface/90 px-2 py-[2px] font-mono text-xs leading-4 whitespace-nowrap text-foreground/70 opacity-0 shadow-[var(--shadow-resting)]" />
    </div>
  );
}
