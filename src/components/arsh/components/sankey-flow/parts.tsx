import type { CSSProperties } from "react";

export const textWidth = (text: string, font: string) => {
  if (typeof document === "undefined") return text.length * 6.4;
  const ctx = document.createElement("canvas").getContext("2d");
  if (!ctx) return text.length * 6.4;
  ctx.font = font;
  return ctx.measureText(text).width;
};
import { BAR, point, type Layout } from "./layout";
import type { Focus } from "./trace";
import type { SankeyLabels } from "./types";

export interface TooltipData {
  title: string;
  valueLine: string;
  sub?: string;
  rows?: { label: string; pct: string }[];
}

export function ChartTooltip({
  data,
  style,
}: {
  data: TooltipData;
  style: CSSProperties;
}) {
  return (
    <div
      aria-hidden="true"
      style={style}
      className="pointer-events-none absolute z-10 min-w-[168px] rounded-[14px] border border-border bg-surface p-3 shadow-floating"
    >
      <p className="text-xs leading-[14.4px] text-secondary">
        <bdi dir="ltr">{data.title}</bdi>
      </p>
      <p className="mt-0.5 text-[15px] font-medium leading-[18px] text-foreground">
        <bdi dir="ltr">{data.valueLine}</bdi>
      </p>
      {data.sub ? (
        <p className="mt-0.5 text-xs leading-[14.4px] text-muted">
          <bdi dir="ltr">{data.sub}</bdi>
        </p>
      ) : null}
      {data.rows?.length ? (
        <div className="mt-2 grid gap-0.5">
          {data.rows.map((row) => (
            <div
              key={row.label}
              className="flex items-baseline justify-between gap-6 text-xs leading-[14.4px]"
            >
              <span className="text-secondary">
                <bdi dir="ltr">{row.label}</bdi>
              </span>
              <span className="font-medium tabular-nums text-foreground">
                <bdi dir="ltr">{row.pct}</bdi>
              </span>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}

export function FlowToggle({
  on,
  label,
  onToggle,
}: {
  on: boolean;
  label: string;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onToggle}
      style={
        on
          ? {
              background:
                "light-dark(var(--accent), oklch(from var(--accent) max(l, 0.63) c h))",
            }
          : undefined
      }
      className={`flex h-8 cursor-pointer items-center gap-[7px] rounded-[13px] px-3 text-[13px] font-medium leading-none transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
        on
          ? "text-white"
          : "border border-border bg-surface-muted text-secondary hover:text-foreground"
      }`}
    >
      <svg width="14" height="4" viewBox="0 0 14 4" aria-hidden="true">
        {[2, 7, 12].map((cx) => (
          <circle key={cx} cx={cx} cy="2" r="1.6" fill="currentColor" />
        ))}
      </svg>
      {label}
    </button>
  );
}

export function SrTable({
  layout,
  label,
  unit,
  labels,
  format,
}: {
  layout: Layout;
  label: string;
  unit: string;
  labels: SankeyLabels;
  format: (value: number) => string;
}) {
  const rows = [...layout.links].sort(
    (a, b) =>
      layout.byId.get(a.source)!.column - layout.byId.get(b.source)!.column ||
      b.value - a.value,
  );
  return (
    <table className="sr-only">
      <caption>{label}</caption>
      <thead>
        <tr>
          <th scope="col">{labels.from}</th>
          <th scope="col">{labels.to}</th>
          <th scope="col">{labels.value}</th>
          <th scope="col">{labels.shareOfSource}</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((link) => {
          const source = layout.byId.get(link.source)!;
          const target = layout.byId.get(link.target)!;
          const share = source.outflow
            ? Math.round((link.value / source.outflow) * 100)
            : 0;
          return (
            <tr key={link.key}>
              <th scope="row">{source.label}</th>
              <td>{target.label}</td>
              <td>
                {format(link.value)}
                {unit ? ` ${unit}` : ""}
              </td>
              <td>{share}%</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

const pct = (part: number, whole: number) =>
  whole ? `${Math.round((part / whole) * 100)}%` : "0%";
export function describeFocus(
  focus: Focus,
  lay: Layout,
  labels: SankeyLabels,
  unit: string,
  totalLabel: string,
  formatValue: (value: number) => string,
): TooltipData {
  const valueLine = (value: number) =>
    `${formatValue(value)}${unit ? ` ${unit}` : ""}`;
  if (focus.type === "link") {
    const link = lay.links.find(
      (l) => l.source === focus.source && l.target === focus.target,
    )!;
    const source = lay.byId.get(focus.source)!;
    const target = lay.byId.get(focus.target)!;
    return {
      title: `${source.label} ${labels.linkJoiner} ${target.label}`,
      valueLine: valueLine(link.value),
      sub: `${pct(link.value, source.outflow)} ${labels.of} ${source.label}, ${pct(link.value, target.inflow)} ${labels.of} ${target.label}`,
    };
  }
  const node = lay.byId.get(focus.id)!;
  const outs = lay.links.filter((l) => l.source === node.id);
  return {
    title: node.label,
    valueLine: valueLine(node.value),
    sub: `${pct(node.value, lay.total)} ${labels.of} ${totalLabel}`,
    rows: outs.map((l) => ({
      label: `${labels.toPrefix} ${lay.byId.get(l.target)!.label}`,
      pct: pct(l.value, node.outflow),
    })),
  };
}

export function StageLabels({
  layout,
  rtl,
  columns,
  pitch,
}: {
  layout: Layout;
  rtl: boolean;
  columns: string[];
  pitch: number;
}) {
  return (
    <div aria-hidden="true" className="relative h-5" style={{ marginBottom: 12 }}>
      {columns.map((name, ci) => {
        if (ci >= layout.columns) return null;
        if (pitch && textWidth(name, "12px 'Inter Variable', Inter, sans-serif") + 16 > pitch)
          return null;
        const [x] = point(layout, rtl, layout.colMain[ci]!, 0);
        return (
          <span
            key={ci}
            className="absolute top-0 text-xs leading-5 text-muted"
            style={rtl ? { right: layout.width - x - BAR } : { left: x }}
          >
            <bdi dir="ltr">{name}</bdi>
          </span>
        );
      })}
    </div>
  );
}
