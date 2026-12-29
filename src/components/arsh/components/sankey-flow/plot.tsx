import type { PointerEvent, RefObject } from "react";
import {
  BAR,
  point,
  ribbonPath,
  seriesColor,
  type Layout,
} from "./layout";
import { ChartTooltip, textWidth, type TooltipData } from "./parts";
import type { Focus, Trace } from "./trace";
import type { Geom } from "./use-sankey";

export interface PlotProps {
  layout: Layout;
  geom: Geom;
  rtl: boolean;
  upright: boolean;
  plotHeight: number;
  trace: Trace | null;
  pour: number;
  dimmed: boolean;
  tip: { data: TooltipData; x: number; y: number } | null;
  focus: Focus | null;
  formatValue: (value: number) => string;
  canvasRef: RefObject<HTMLCanvasElement | null>;
  onHover: (focus: Focus) => (event: PointerEvent) => void;
  onTap: (focus: Focus) => (event: PointerEvent) => void;
}

export function Plot(props: PlotProps) {
  const {
    layout, geom, rtl, upright, plotHeight, trace, pour, dimmed,
    tip, focus, formatValue, canvasRef, onHover, onTap,
  } = props;
  return (
    <>
  <svg
    aria-hidden="true"
    className="absolute inset-0"
    width={layout.width}
    height={plotHeight}
  >
    {layout.links.map((link) => {
      const g = geom.links.get(link.key) ?? link;
      const source = layout.byId.get(link.source)!;
      const focusLink: Focus = {
        type: "link",
        source: link.source,
        target: link.target,
      };
      return (
        <path
          key={link.key}
          d={ribbonPath(layout, rtl, g, g.thick)}
          fill={
            source.column === 0
              ? `color-mix(in oklab, ${seriesColor(source.index)} 22%, transparent)`
              : "color-mix(in oklab, var(--foreground) 9%, transparent)"
          }
          opacity={dimmed ? 0.32 : 1}
          style={{ transition: "opacity 250ms" }}
          onPointerEnter={onHover(focusLink)}
          onPointerDown={onTap(focusLink)}
        />
      );
    })}
    {trace
      ? layout.links.map((link) => {
          const amount = trace!.linkAmount.get(link.key) ?? 0;
          if (!amount) return null;
          const g = geom.links.get(link.key) ?? link;
          return (
            <path
              key={`trace-${link.key}`}
              d={ribbonPath(
                layout,
                rtl,
                g,
                amount * layout.scale * pour,
              )}
              fill={`color-mix(in oklab, ${seriesColor(trace!.hueIndex)} 34%, transparent)`}
              pointerEvents="none"
            />
          );
        })
      : null}
    {layout.nodes.map((node) => {
      const g = geom.nodes.get(node.id) ?? node;
      const [x, y] = point(
        layout,
        rtl,
        upright ? g.main : g.main + BAR,
        g.cross,
      );
      const traced = trace?.nodeAmount.get(node.id) ?? 0;
      const focusNode: Focus = { type: "node", id: node.id };
      return (
        <g key={node.id}>
          <rect
            x={upright ? x : x - BAR}
            y={y}
            width={upright ? g.size : BAR}
            height={upright ? BAR : g.size}
            rx={2.5}
            fill={
              node.column === 0
                ? seriesColor(node.index)
                : "color-mix(in oklab, var(--foreground) 72%, var(--surface))"
            }
            opacity={dimmed ? 0.35 : 1}
            style={{ transition: "opacity 250ms" }}
          />
          {traced > 0 ? (
            <rect
              x={upright ? (rtl ? x + g.size - traced * layout.scale * pour : x) : x - BAR}
              y={y}
              width={upright ? traced * layout.scale * pour : BAR}
              height={upright ? BAR : traced * layout.scale * pour}
              rx={2.5}
              fill={seriesColor(trace!.hueIndex)}
              pointerEvents="none"
            />
          ) : null}
          <rect
            x={upright ? x : x - BAR - 5}
            y={upright ? y - 5 : y}
            width={upright ? g.size : BAR + 14}
            height={upright ? BAR + 14 : g.size}
            fill="transparent"
            onPointerEnter={onHover(focusNode)}
            onPointerDown={onTap(focusNode)}
          />
        </g>
      );
    })}
  </svg>
  <canvas
    ref={canvasRef}
    aria-hidden="true"
    className="pointer-events-none absolute inset-0"
    style={{ width: layout.width, height: plotHeight }}
  />
  {layout.nodes.map((node) => {
    const g = geom.nodes.get(node.id) ?? node;
    const inline = !upright && g.size < 36;
    const nameW = textWidth(node.label, "12px 'Inter Variable', Inter, sans-serif");
    const valueW = textWidth(formatValue(node.value), "500 12px 'Inter Variable', Inter, sans-serif");
    const labelW = inline ? nameW + valueW + 14 : Math.max(nameW, valueW) + 8;
    let left: number;
    let top: number;
    if (upright) {
      const barX = rtl ? layout.width - g.cross - g.size : g.cross;
      left = Math.max(0, Math.min(layout.width - labelW, barX + 4));
      top = g.main + BAR + 6;
    } else if (rtl) {
      left = layout.width - g.main - BAR - 7 - labelW;
      top = g.cross + g.size / 2 - (inline ? 7 : 15);
    } else {
      left = g.main + BAR + 7;
      top = g.cross + g.size / 2 - (inline ? 7 : 15);
    }
    return (
      <div
        key={node.id}
        aria-hidden="true"
        className="pointer-events-none absolute whitespace-nowrap"
        style={{ left, top }}
      >
        {inline ? (
          <span dir="ltr" className="flex items-baseline gap-1.5">
            <span className="text-xs leading-[14.4px] text-secondary">
              <bdi dir="ltr">{node.label}</bdi>
            </span>
            <span className="text-xs font-medium leading-[14.4px] text-foreground">
              <bdi dir="ltr">{formatValue(node.value)}</bdi>
            </span>
          </span>
        ) : (
          <>
            <span className="block text-xs leading-[14.4px] text-secondary">
              <bdi dir="ltr">{node.label}</bdi>
            </span>
            <span className="block text-[13px] font-medium leading-[15.6px] tabular-nums text-foreground">
              <bdi dir="ltr">{formatValue(node.value)}</bdi>
            </span>
          </>
        )}
      </div>
    );
  })}
  {tip && focus ? (
    <ChartTooltip
      data={tip.data}
      style={{
        left: Math.max(0, Math.min(layout.width - 184, tip.x + 14)),
        top: Math.max(0, Math.min(plotHeight - 120, tip.y + 14)),
      }}
    />
  ) : null}
    </>
  );
}
