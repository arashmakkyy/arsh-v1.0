import { motion, useReducedMotion } from "motion/react";
import { MONTHS, rate, weightedRate } from "./cohort-data";
import { Curves } from "./curves";
import { useChartGeometry, type Cursor } from "./geometry";
import { wash } from "./parts";
import { CellTooltip } from "./tooltip";
import type { CohortRetentionLabels, CohortSegment, CohortView } from "./types";

export type { Cursor };

const shortLabel = (label: string) => label.replace(/ 20(\d\d)$/, " ’$1");

export function Chart({
  segment,
  view,
  labels,
  cursor,
  onCursor,
}: {
  segment: CohortSegment;
  view: CohortView;
  labels: CohortRetentionLabels;
  cursor: Cursor | null;
  onCursor: (cursor: Cursor | null) => void;
}) {
  const reduced = useReducedMotion();
  const {
    wrapRef, width, rtl, compact, labelW, rowH, pitch, cellW,
    axisBaseline, height, x, centerX, yFor, cellAt,
  } = useChartGeometry(segment);
  const averages = Array.from({ length: MONTHS }, (_, m) => weightedRate(segment, m));
  const fade = reduced ? { duration: 0 } : { duration: 0.45, ease: [0.22, 1, 0.36, 1] as const };

  const active = cursor ? segment.cohorts[cursor.row] : null;
  const activeRate = cursor && active ? rate(active, cursor.col) : null;

  return (
    <div ref={wrapRef} className="relative w-full" style={{ height }}>
      {/* Geometry is mirrored manually for RTL; dir="ltr" keeps SVG
          text-anchor start/end physical, otherwise inherited RTL direction
          flips anchor semantics and pushes row labels off the card. */}
      <svg
        style={{ direction: "ltr" }}
        width={width}
        height={height}
        className="block touch-pan-y"
        aria-hidden
        onPointerMove={(e) => {
          if (e.pointerType === "touch") return;
          const cell = cellAt(e.clientX, e.clientY);
          if (cell) onCursor(cell);
        }}
        onPointerLeave={() => onCursor(null)}
        onClick={(e) => {
          const cell = cellAt(e.clientX, e.clientY);
          if (cell) onCursor(cell);
        }}
      >
        <Curves
          segment={segment}
          view={view}
          cursor={cursor}
          width={width}
          labelW={labelW}
          rtl={rtl}
          centerX={centerX}
          yFor={yFor}
          averages={averages}
          fade={fade}
        />

        {/* Heatmap */}
        <motion.g
          initial={false}
          animate={{ opacity: view === "heatmap" ? 1 : 0 }}
          transition={fade}
          style={{ pointerEvents: view === "heatmap" ? "auto" : "none" }}
        >
          {segment.cohorts.map((cohort, r) => (
            <g key={cohort.label}>
              <text
                x={rtl ? width : 0}
                y={1 + r * pitch + rowH / 2 + 4}
                textAnchor={rtl ? "end" : "start"}
                fontSize={12}
                className={cursor?.row === r ? "fill-accent font-medium" : "fill-secondary"}
              >
                {compact ? shortLabel(cohort.label) : cohort.label}
              </text>
              {!compact && (
                <text
                  x={rtl ? width - labelW + 12 : labelW - 12}
                  y={1 + r * pitch + rowH / 2 + 4}
                  textAnchor={rtl ? "start" : "end"}
                  fontSize={12}
                  className={cursor?.row === r ? "fill-accent" : "fill-muted"}
                >
                  {cohort.size.toLocaleString("en-US")}
                </text>
              )}
              {cohort.retained.map((kept, m) => {
                if (kept == null) return null;
                const value = (kept / cohort.size) * 100;
                const dimmed = cursor != null && cursor.row !== r && cursor.col !== m;
                return (
                  <g
                    key={m}
                    opacity={dimmed ? 0.32 : 1}
                    style={{ transition: `opacity 200ms ${reduced ? 0 : (r + m) * 6}ms` }}
                  >
                    <rect
                      x={x(m)}
                      y={1 + r * pitch}
                      width={cellW}
                      height={rowH}
                      rx={compact ? 3 : 5}
                      style={{
                        fill: wash(value),
                        transition: `fill 500ms ${reduced ? 0 : (r + m) * 12}ms`,
                      }}
                    />
                    {!compact && (
                      <text
                        x={centerX(m)}
                        y={1 + r * pitch + rowH / 2 + 4}
                        textAnchor="middle"
                        fontSize={12}
                        className="fill-foreground"
                      >
                        {Math.round(value)}
                      </text>
                    )}
                  </g>
                );
              })}
            </g>
          ))}
          {/* Average row */}
          <text
            x={rtl ? width : 0}
            y={1 + segment.cohorts.length * pitch + rowH / 2 + 4}
            textAnchor={rtl ? "end" : "start"}
            fontSize={12}
            fontWeight={600}
            className="fill-foreground"
          >
            {labels.average}
          </text>
          {!compact && (
            <text
              x={rtl ? width - labelW + 12 : labelW - 12}
              y={1 + segment.cohorts.length * pitch + rowH / 2 + 4}
              textAnchor={rtl ? "start" : "end"}
              fontSize={12}
              className="fill-muted"
            >
              {segment.cohorts.reduce((s, c) => s + c.size, 0).toLocaleString("en-US")}
            </text>
          )}
          {averages.map((value, m) => (
            <g
              key={m}
              opacity={cursor != null && cursor.col !== m ? 0.32 : 1}
              style={{ transition: "opacity 200ms" }}
            >
              <rect
                x={x(m)}
                y={1 + segment.cohorts.length * pitch}
                width={cellW}
                height={rowH}
                rx={compact ? 3 : 5}
                style={{ fill: wash(value), transition: "fill 500ms" }}
              />
              {!compact && (
                <text
                  x={centerX(m)}
                  y={1 + segment.cohorts.length * pitch + rowH / 2 + 4}
                  textAnchor="middle"
                  fontSize={12}
                  className="fill-foreground"
                >
                  {Math.round(value)}
                </text>
              )}
            </g>
          ))}
          {cursor && view === "heatmap" && (
            <rect
              x={x(cursor.col) - 1}
              y={cursor.row * pitch}
              width={cellW + 2}
              height={rowH + 2}
              rx={compact ? 4 : 6}
              fill="none"
              strokeWidth={1.5}
              className="stroke-foreground"
              style={{ transition: "x 150ms, y 150ms" }}
            />
          )}
        </motion.g>

        {/* Month axis */}
        <text
          x={rtl ? width : 0}
          y={axisBaseline}
          textAnchor={rtl ? "end" : "start"}
          fontSize={11}
          className="fill-muted"
        >
          {compact ? labels.monthShort : labels.monthsSinceSignup}
        </text>
        {Array.from({ length: MONTHS }, (_, m) => (
          <text
            key={m}
            x={centerX(m)}
            y={axisBaseline}
            textAnchor="middle"
            fontSize={11}
            fontWeight={cursor?.col === m ? 600 : 400}
            className={cursor?.col === m ? "fill-foreground" : "fill-muted"}
          >
            {m + 1}
          </text>
        ))}
      </svg>

      {cursor && active && activeRate != null && (
        <CellTooltip
          segment={segment}
          cursor={cursor}
          labels={labels}
          averages={averages}
          labelW={labelW}
          cellW={cellW}
          pitch={pitch}
          height={height}
        />
      )}
    </div>
  );
}
