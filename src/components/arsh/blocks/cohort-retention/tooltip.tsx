import { rate } from "./cohort-data";
import type { Cursor } from "./geometry";
import type { CohortRetentionLabels, CohortSegment } from "./types";

export function CellTooltip({
  segment,
  cursor,
  labels,
  averages,
  labelW,
  cellW,
  pitch,
  height,
}: {
  segment: CohortSegment;
  cursor: Cursor;
  labels: CohortRetentionLabels;
  averages: number[];
  labelW: number;
  cellW: number;
  pitch: number;
  height: number;
}) {
  const active = segment.cohorts[cursor.row]!;
  const activeRate = rate(active, cursor.col)!;
  return (
    <div
      className="pointer-events-none absolute z-10 w-[200px] rounded-[20px] border border-border bg-surface px-[14px] py-3 shadow-[0_8px_24px_-8px_oklch(0_0_0/0.1),0_1px_3px_oklch(0_0_0/0.035)]"
      style={{
        top: Math.max(0, Math.min(cursor.row * pitch, height - 132)),
        insetInlineStart:
          cursor.col < 8
            ? labelW + (cursor.col + 1) * (cellW + 2) + 6
            : labelW + cursor.col * (cellW + 2) - 208,
      }}
    >
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-[13px] font-semibold text-foreground">
          <bdi>
            {active.label} {labels.cohortSuffix}
          </bdi>
        </span>
        <span className="text-xs text-muted">
          <bdi>
            {labels.month} {cursor.col + 1}
          </bdi>
        </span>
      </div>
      <div className="mt-1 text-xl leading-[1.25] font-medium text-foreground tabular-nums">
        <bdi dir="ltr">{activeRate.toFixed(1)}%</bdi>
      </div>
      <div className="mt-2 flex items-baseline justify-between text-xs leading-[1.45]">
        <span className="text-muted">
          <bdi>{labels.stillActive}</bdi>
        </span>
        <span className="font-medium text-foreground tabular-nums">
          <bdi dir="ltr">
            {active.retained[cursor.col]!.toLocaleString("en-US")} {labels.of}{" "}
            {active.size.toLocaleString("en-US")}
          </bdi>
        </span>
      </div>
      <div className="flex items-baseline justify-between text-xs leading-[1.45]">
        <span className="text-muted">
          <bdi>{labels.vsAverage}</bdi>
        </span>
        <span
          className={`font-medium tabular-nums ${
            activeRate - averages[cursor.col]! >= 0
              ? "text-[oklch(from_var(--success)_l_calc(c*1.3)_calc(h-12))]"
              : "text-[oklch(from_var(--danger)_l_calc(c*1.15)_calc(h+15))]"
          }`}
        >
          <bdi dir="ltr">
            {activeRate - averages[cursor.col]! >= 0 ? "+" : "−"}
            {Math.abs(activeRate - averages[cursor.col]!).toFixed(1)} {labels.pts}
          </bdi>
        </span>
      </div>
    </div>
  );
}
