import { useMemo } from "react";
import { rangeOf, rowsInRange } from "./actions";
import { isNumeric } from "./data-grid-model";
import { RollingNumber } from "./shared";
import type { GridState, ViewNode } from "./use-grid-state";

const colLetter = (i: number) => {
  let n = i + 1;
  let s = "";
  while (n > 0) {
    s = String.fromCharCode(65 + ((n - 1) % 26)) + s;
    n = Math.floor((n - 1) / 26);
  }
  return s;
};

export function StatusBar({ grid, nodes }: { grid: GridState; nodes: ViewNode[] }) {
  const { props } = grid;
  const range = rangeOf(grid);
  const stats = useMemo(() => {
    let count = 0;
    let sum = 0;
    let numeric = 0;
    for (const { row } of rowsInRange(nodes, grid, range)) {
      for (let c = range.c1; c <= range.c2; c++) {
        const col = grid.visibleColumns[c]!;
        const v = row[col.key];
        if (v !== null && v !== undefined && v !== "") count++;
        if (typeof v === "number" && isNumeric(col)) {
          sum += v;
          numeric++;
        }
      }
    }
    return { count, sum, avg: numeric ? sum / numeric : null };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nodes, range.r1, range.r2, range.c1, range.c2, grid.rows]);
  const address =
    range.r1 === range.r2 && range.c1 === range.c2
      ? `${colLetter(grid.anchor.c)}${grid.anchor.r + 1}`
      : `${colLetter(range.c1)}${range.r1 + 1}:${colLetter(range.c2)}${range.r2 + 1}`;
  return (
  <div className="flex min-h-10 flex-wrap items-center gap-x-5 gap-y-1 border-t border-border-subtle px-4 py-2 text-xs">
    {props.selectionStats !== false && nodes.length > 0 && (
      <>
        <span className="min-w-14 font-medium">{address}</span>
        <span className="text-secondary">
          <bdi dir="ltr">Count{" "}
          <span className="font-medium text-foreground tabular-nums">
            <RollingNumber value={stats.count} render={(n) => String(Math.round(n))} />
          </span></bdi>
        </span>
        {stats.avg !== null && (range.r1 !== range.r2 || range.c1 !== range.c2) && (
          <>
            <span className="text-secondary">
              <bdi dir="ltr">Sum{" "}
              <span className="font-medium text-foreground tabular-nums">
                <RollingNumber
                  value={stats.sum}
                  render={(n) => n.toLocaleString("en-US", { maximumFractionDigits: 2 })}
                />
              </span></bdi>
            </span>
            <span className="text-secondary">
              <bdi dir="ltr">Average{" "}
              <span className="font-medium text-foreground tabular-nums">
                <RollingNumber
                  value={stats.avg}
                  render={(n) => n.toLocaleString("en-US", { maximumFractionDigits: 2 })}
                />
              </span></bdi>
            </span>
          </>
        )}
      </>
    )}
    <span className="flex-1" />
    <span aria-live="polite" className="text-secondary @max-[479px]:w-full">
      {grid.message}
    </span>
  </div>
  );
}
