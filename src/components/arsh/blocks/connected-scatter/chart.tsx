import { useMemo } from "react";
import { PlotBase } from "./plot-base";
import {
  makePlot,
  sampleSpline,
  smoothPath,
  toXY,
} from "./geometry";
import type {
  ConnectedScatterLabels,
  ScatterAxis,
  ScatterNote,
  ScatterPoint,
} from "./types";
export const ACCENT =
  "light-dark(var(--accent), oklch(from var(--accent) calc(l + 0.17) calc(c * 0.95) h))";
interface ChartProps {
  width: number;
  height: number;
  points: ScatterPoint[];
  display: ScatterPoint[];
  notes: ScatterNote[];
  xAxis: ScatterAxis;
  yAxis: ScatterAxis;
  targetRatio: number;
  headT: number;
  hover: number | null;
  settled: boolean;
  rtl: boolean;
  formatValue: (n: number) => string;
  labels: ConnectedScatterLabels;
  onHover: (index: number | null) => void;
  onPick: (index: number) => void;
}
export function Chart(p: ChartProps) {
  const plot = makePlot(p.width, p.height);
  const xy = useMemo(
    () => toXY(plot, p.xAxis, p.yAxis, p.display),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [p.width, p.height, p.display, p.xAxis, p.yAxis],
  );
  const spline = useMemo(() => sampleSpline(xy), [xy]);
  const head = spline.at(p.headT);
  const frac = spline.fractionAt(p.headT);
  const narrow = plot.right - plot.left < 480;
  const d = smoothPath(xy);
  const labelAt = (index: number, text: string, side: string, strong = false) => {
    const pt = xy[index];
    if (!pt) return null;
    const conf = {
      above: { x: pt.x, y: pt.y - 16, anchor: "middle" },
      below: { x: pt.x, y: pt.y + 24, anchor: "middle" },
      start: { x: pt.x - 10, y: pt.y + 4, anchor: "end" },
      end: { x: pt.x + 10, y: pt.y + 4, anchor: "start" },
    }[side] ?? { x: pt.x, y: pt.y - 16, anchor: "middle" };
    return (
      <text
        key={`${index}-${text}`}
        x={conf.x}
        y={conf.y}
        textAnchor={conf.anchor as "middle"}
        fontSize={12}
        style={{
          fill: strong ? "var(--foreground)" : "var(--text-secondary)",
          stroke: "var(--surface)",
          strokeWidth: 4,
          paintOrder: "stroke",
        }}
      >
        {text}
      </text>
    );
  };
  const firstSide =
    (xy[1]?.x ?? 0) >= (xy[0]?.x ?? 0) ? "start" : "end";
  return (
    <svg
      width={p.width}
      height={p.height}
      viewBox={`0 0 ${p.width} ${p.height}`}
      className="block max-w-full"
      aria-hidden="true"
      style={{ direction: "ltr" }}
    >
      <PlotBase plot={plot} xAxis={p.xAxis} yAxis={p.yAxis} targetRatio={p.targetRatio} narrow={narrow} labels={p.labels} formatValue={p.formatValue} />
      <rect
        x={head.x - 0.5}
        y={head.y}
        width={1}
        height={Math.max(0, plot.bottom - head.y)}
        opacity={0.7}
        style={{ fill: "var(--border-strong)" }}
      />
      <rect
        x={plot.left}
        y={head.y - 0.5}
        width={Math.max(0, head.x - plot.left)}
        height={1}
        opacity={0.7}
        style={{ fill: "var(--border-strong)" }}
      />
      <path
        d={d}
        fill="none"
        strokeWidth={1.5}
        strokeDasharray="2 4"
        strokeLinecap="round"
        style={{ stroke: "var(--border-strong)" }}
      />
      <path
        d={d}
        fill="none"
        strokeWidth={2.25}
        strokeLinecap="round"
        strokeLinejoin="round"
        pathLength={1}
        strokeDasharray={`${frac} 1`}
        style={{ stroke: ACCENT }}
      />
      {xy.slice(0, -1).map((_, i) => {
        const mid = spline.at(i + 0.5);
        const past = i + 0.5 <= p.headT;
        return (
          <path
            key={i}
            d="M-3.5 -3.5 L3.5 0 L-3.5 3.5 Z"
            transform={`translate(${mid.x} ${mid.y}) rotate(${(mid.angle * 180) / Math.PI})`}
            style={{ fill: past ? ACCENT : "var(--text-muted)" }}
            opacity={p.settled || past ? 1 : 0}
          />
        );
      })}
      {xy.map((pt, i) => {
        const past = i <= p.headT;
        return (
          <g key={i}>
            <circle
              cx={pt.x}
              cy={pt.y}
              r={11}
              opacity={p.hover === i ? 1 : 0}
              style={{ fill: ACCENT, fillOpacity: 0.12 }}
            />
            <circle
              cx={pt.x}
              cy={pt.y}
              r={past ? 3.25 : 3}
              strokeWidth={1.5}
              style={{
                fill: past ? ACCENT : "var(--surface)",
                stroke: past ? "var(--surface)" : "var(--text-muted)",
              }}
            />
            <circle
              cx={pt.x}
              cy={pt.y}
              r={14}
              fill="transparent"
              style={{ cursor: "pointer" }}
              onMouseEnter={() => p.onHover(i)}
              onMouseLeave={() => p.onHover(null)}
              onClick={() => p.onPick(i)}
            />
          </g>
        );
      })}
      {p.settled && labelAt(0, p.points[0]?.label ?? "", firstSide)}
      {p.settled &&
        labelAt(
          p.points.length - 1,
          p.points[p.points.length - 1]?.label ?? "",
          "start",
          true,
        )}
      {p.settled &&
        !narrow &&
        p.notes.map((n) => labelAt(n.index, n.text, n.side ?? "above"))}
      <circle
        cx={head.x}
        cy={head.y}
        r={13}
        style={{ fill: ACCENT, fillOpacity: 0.12 }}
      />
      <circle
        cx={head.x}
        cy={head.y}
        r={6}
        strokeWidth={2.5}
        style={{ fill: ACCENT, stroke: "var(--surface)" }}
      />
    </svg>
  );
}
