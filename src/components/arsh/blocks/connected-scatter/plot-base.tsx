import { scaleX, scaleY, ticks, type Plot } from "./geometry";
import type { ConnectedScatterLabels, ScatterAxis } from "./types";

const GREEN =
  "light-dark(var(--tone-green), oklch(from var(--tone-green) calc(l - 0.01) c h))";
const halo = {
  stroke: "var(--surface)",
  strokeWidth: 4,
  paintOrder: "stroke",
} as const;
const fmtTick = (v: number, format: (n: number) => string) =>
  v >= 1000 && v % 1000 === 0 ? `$${v / 1000}k` : format(v);

interface PlotBaseProps {
  plot: Plot;
  xAxis: ScatterAxis;
  yAxis: ScatterAxis;
  targetRatio: number;
  narrow: boolean;
  labels: ConnectedScatterLabels;
  formatValue: (n: number) => string;
}

export function PlotBase(p: PlotBaseProps) {
  const { plot } = p;
  const yAt = (x: number) => x * p.targetRatio;
  const zx1 = Math.max(
    p.xAxis.min,
    Math.min(p.xAxis.max, p.yAxis.min / p.targetRatio),
  );
  const zx2 = Math.max(
    p.xAxis.min,
    Math.min(p.xAxis.max, p.yAxis.max / p.targetRatio),
  );
  const zone =
    `M${scaleX(plot, p.xAxis, zx1)} ${plot.bottom} ` +
    `L${scaleX(plot, p.xAxis, zx2)} ${scaleY(plot, p.yAxis, yAt(zx2))} ` +
    `L${plot.right} ${scaleY(plot, p.yAxis, yAt(p.xAxis.max))} ` +
    `L${plot.right} ${plot.top} L${plot.left} ${plot.top} ` +
    `L${plot.left} ${plot.bottom} Z`;
  const angle =
    Math.atan2(
      scaleY(plot, p.yAxis, yAt(zx2)) - plot.bottom,
      scaleX(plot, p.xAxis, zx2) - scaleX(plot, p.xAxis, zx1),
    ) *
    (180 / Math.PI);
  const labelX = plot.right - 52;
  const labelY =
    scaleY(
      plot,
      p.yAxis,
      yAt(
        p.xAxis.min +
          ((labelX - plot.left) / (plot.right - plot.left)) *
            (p.xAxis.max - p.xAxis.min),
      ),
    ) - 11;
  const xTicks = ticks(p.xAxis).filter((_, i) => !p.narrow || i % 2 === 1);
  return (
    <>
      <path d={zone} style={{ fill: "var(--tone-green)", opacity: 0.06 }} />
      {ticks(p.yAxis).map((v) => (
        <g key={v}>
          <line
            x1={plot.left}
            x2={plot.right}
            y1={scaleY(plot, p.yAxis, v)}
            y2={scaleY(plot, p.yAxis, v)}
            strokeWidth={1}
            style={{ stroke: "var(--border-subtle)" }}
          />
          <text
            x={plot.left - 8}
            y={scaleY(plot, p.yAxis, v) + 4}
            textAnchor="end"
            fontSize={12}
            style={{ fill: "var(--text-muted)" }}
          >
            {fmtTick(v, p.formatValue)}
          </text>
        </g>
      ))}
      {xTicks.map((v) => (
        <text
          key={v}
          x={scaleX(plot, p.xAxis, v)}
          y={plot.bottom + 22}
          textAnchor={
            v === p.xAxis.min ? "start" : v === p.xAxis.max ? "end" : "middle"
          }
          fontSize={12}
          style={{ fill: "var(--text-muted)" }}
        >
          {p.formatValue(v)}
        </text>
      ))}
      <line
        x1={scaleX(plot, p.xAxis, zx1)}
        y1={plot.bottom}
        x2={plot.right}
        y2={scaleY(plot, p.yAxis, yAt(p.xAxis.max))}
        strokeWidth={1.25}
        strokeDasharray="4 4"
        style={{ stroke: "var(--text-muted)" }}
      />
      {!p.narrow && (
        <>
          <text
            x={plot.left + 12}
            y={plot.top + 20}
            fontSize={12}
            style={{ fill: GREEN, ...halo }}
          >
            {p.labels.healthyAbove.replace("{target}", String(p.targetRatio))}
          </text>
          <text
            x={labelX}
            y={labelY}
            textAnchor="end"
            fontSize={12}
            transform={`rotate(${angle} ${labelX} ${labelY})`}
            style={{ fill: "var(--text-secondary)", ...halo }}
          >
            {`${p.targetRatio}x ${p.xAxis.name}`}
          </text>
        </>
      )}
    </>
  );
}
