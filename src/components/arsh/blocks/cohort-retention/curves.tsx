import { motion } from "motion/react";
import { rate } from "./cohort-data";
import type { Cursor } from "./geometry";
import type { CohortSegment, CohortView } from "./types";

export function Curves({
  segment,
  view,
  cursor,
  width,
  labelW,
  rtl,
  centerX,
  yFor,
  averages,
  fade,
}: {
  segment: CohortSegment;
  view: CohortView;
  cursor: Cursor | null;
  width: number;
  labelW: number;
  rtl: boolean;
  centerX: (col: number) => number;
  yFor: (value: number) => number;
  averages: number[];
  fade: { duration: number; ease?: readonly [number, number, number, number] };
}) {
  const line = (values: (number | null)[]) =>
    values
      .map((v, m) => (v == null ? null : `${centerX(m).toFixed(1)},${yFor(v).toFixed(1)}`))
      .filter(Boolean)
      .join(" ");
  return (
  <motion.g
    initial={false}
    animate={{ opacity: view === "curves" ? 1 : 0 }}
    transition={fade}
    style={{ pointerEvents: "none" }}
  >
    {[100, 75, 50, 25, 0].map((tick) => (
      <g key={tick}>
        <line
          x1={rtl ? 0 : labelW}
          x2={rtl ? width - labelW : width}
          y1={yFor(tick)}
          y2={yFor(tick)}
          className="stroke-border-subtle"
          strokeWidth={1}
        />
        <text
          x={rtl ? width - labelW + 12 : labelW - 12}
          y={yFor(tick) + 4}
          textAnchor={rtl ? "start" : "end"}
          fontSize={11}
          className="fill-muted"
        >
          {tick}%
        </text>
      </g>
    ))}
    {segment.cohorts.map((cohort, r) => (
      <polyline
        key={cohort.label}
        points={line(cohort.retained.map((_, m) => rate(cohort, m)))}
        fill="none"
        strokeWidth={1.25}
        className="stroke-muted"
        opacity={cursor && cursor.row !== r ? 0.25 : 0.55}
        style={{ transition: "opacity 200ms" }}
      />
    ))}
    <polyline
      points={line(averages)}
      fill="none"
      strokeWidth={2}
      strokeLinejoin="round"
      strokeLinecap="round"
      className="stroke-accent"
    />
    {averages.map((value, m) => (
      <circle key={m} cx={centerX(m)} cy={yFor(value)} r={3} className="fill-accent" />
    ))}
  </motion.g>
  );
}
