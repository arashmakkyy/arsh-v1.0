import { ChevronDown, ChevronsDownUp, ChevronsUpDown } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useMemo } from "react";
import { cn } from "./cn";
import {
  aggregate, columnLeaves, columnTree, fieldById, flattenRows, formatValue, heatOpacity, rowTree,
  type PivotNode,
} from "./engine";
import { motionTokens, pickTransition } from "./motion";
import { AGG_LABELS, type PivotField, type PivotLayout, type PivotRecord } from "./types";

interface Props {
  layout: PivotLayout;
  fields: PivotField[];
  records: PivotRecord[];
  collapsed: Set<string>;
  onToggleGroup: (key: string) => void;
  onToggleAll: () => void;
  allCollapsed: boolean;
}

export function PivotTable({ layout, fields, records, collapsed, onToggleGroup, onToggleAll, allCollapsed }: Props) {
  const reduced = useReducedMotion();
  const rows = useMemo(() => rowTree(layout, fields, records), [layout, fields, records]);
  const cols = useMemo(() => columnTree(layout, fields, records), [layout, fields, records]);
  const leaves = useMemo(() => columnLeaves(cols), [cols]);
  const displayRows = useMemo(() => flattenRows(rows, collapsed), [rows, collapsed]);
  const values = layout.values;
  const colDepth = Math.max(1, layout.columns.length);
  const multiValue = values.length > 1;
  const rowLabel = layout.rows.map((c) => fieldById(fields, c.field).label).join(" / ") || "Total";
  const firstValue = values[0] ? fieldById(fields, values[0].field) : undefined;
  const firstAgg = values[0]?.agg ?? firstValue?.aggs?.[0] ?? "sum";

  const heatRange = useMemo(
    () =>
      values.map((chip) => {
        if (!chip.heat) return null;
        const field = fieldById(fields, chip.field);
        const cells: number[] = [];
        for (const row of displayRows) {
          if (row.children.length) continue;
          for (const leaf of leaves) {
            if (leaf.subtotal) continue;
            cells.push(aggregate(records, layout, row.path, leaf.path, chip, field));
          }
        }
        return cells.length ? { min: Math.min(...cells), max: Math.max(...cells) } : null;
      }),
    [values, fields, displayRows, leaves, records, layout],
  );

  const leafCount = Math.max(1, leaves.length);
  const gridCols = `var(--pb-row-w) repeat(${leafCount * values.length + values.length}, var(--pb-col-w))`;
  const cornerText = (level: number) => {
    if (level === 0 && colDepth > 1 && firstValue) return `${firstValue.label} (${AGG_LABELS[firstAgg].toLowerCase()})`;
    if (level === colDepth - 1 && !multiValue) return rowLabel;
    if (level === 0 && multiValue) return rowLabel;
    return "";
  };

  const headerCells = (level: number) => {
    const headCls = "sticky z-20 flex h-10 items-center justify-end border-b border-border-subtle bg-surface pe-3 text-[12px] leading-[17.4px] font-medium text-(--pb-label)";
    if (level === colDepth) {
      // value labels under each leaf, plus the total
      return [...leaves, null].flatMap((_leaf, li) =>
        values.map((chip, vi) => (
          <div key={`v-${li}-${vi}`} role="columnheader" className={headCls} style={{ top: level * 40 }} >
            <bdi dir="ltr">{fieldById(fields, chip.field).label}</bdi>
          </div>
        )),
      );
    }
    const cells: React.ReactNode[] = [];
    const walk = (node: PivotNode) => {
      const span = Math.max(1, columnLeaves([node]).length) * values.length;
      if (node.depth === level || !node.children.length) {
        cells.push(
          <div
            key={node.key}
            role="columnheader"
            aria-colspan={span}
            style={{ gridColumn: `span ${span}`, top: level * 40 }}
            className={headCls}
          >
            <bdi dir="ltr">{node.depth === level ? node.label : ""}</bdi>
          </div>,
        );
        return;
      }
      node.children.forEach(walk);
      if (level === colDepth - 1) {
        cells.push(
          <div key={`${node.key}-t`} role="columnheader" aria-colspan={values.length} style={{ gridColumn: `span ${values.length}`, top: level * 40 }} className={headCls}>
            <bdi dir="ltr">{node.label} total</bdi>
          </div>,
        );
      }
    };
    cols.forEach(walk);
    if (!cols.length) {
      cells.push(<div key="only" role="columnheader" style={{ gridColumn: `span ${values.length}`, top: level * 40 }} className={headCls}><bdi dir="ltr">{firstValue?.label}</bdi></div>);
    }
    cells.push(
      <div key="total" role="columnheader" aria-colspan={values.length} style={{ gridColumn: `span ${values.length}`, top: level * 40 }} className={headCls}>
        Total
      </div>,
    );
    return cells;
  };

  const cell = (row: PivotNode | null, leaf: PivotNode | null, vi: number) => {
    const chip = values[vi]!;
    const field = fieldById(fields, chip.field);
    const value = aggregate(records, layout, row?.path ?? [], leaf?.path ?? [], chip, field);
    const range = heatRange[vi];
    const shaded = Boolean(range && row && !row.children.length && leaf && !leaf.subtotal);
    const text = formatValue(value, chip, field);
    return (
      <div key={`${leaf?.key ?? "total"}-${vi}`} role="cell" className="relative flex h-10 items-center justify-end border-b border-border-subtle pe-3 font-medium">
        {shaded && (
          <span
            aria-hidden
            className="absolute inset-x-[3px] inset-y-[3px] rounded-lg bg-(--pb-heat) transition-opacity duration-300"
            style={{ opacity: heatOpacity(value, range!.min, range!.max) }}
          />
        )}
        <motion.span
          key={text}
          dir="ltr"
          initial={reduced ? false : { opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={pickTransition(reduced, motionTokens.spring.smooth)}
          className="relative tabular-nums"
        >
          {text}
        </motion.span>
      </div>
    );
  };

  const headerLevels = colDepth + (multiValue ? 1 : 0);
  return (
    <div
      role="table"
      aria-label="Pivot results"
      tabIndex={0}
      className="h-[360px] overflow-auto outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--pb-accent)"
    >
      <div className="min-w-full" style={{ display: "grid", gridTemplateColumns: gridCols, width: "max-content" }}>
        {Array.from({ length: headerLevels }, (_, level) => (
          <div key={`h-${level}`} role="row" className="contents">
            <div
              role="columnheader"
              className={cn(
                "sticky start-0 z-30 flex h-10 items-center gap-1.5 border-b border-border-subtle bg-surface ps-1 pe-3 font-medium text-(--pb-label)",
                level === 0 ? "top-0" : "top-10",
              )}
              style={{ top: level * 40 }}
            >
              {level === headerLevels - 1 && rows.some((r) => r.children.length) ? (
                <button
                  type="button"
                  onClick={onToggleAll}
                  aria-label={allCollapsed ? "Expand all groups" : "Collapse all groups"}
                  className="flex size-8 shrink-0 items-center justify-center rounded-[13px] outline-none transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-(--pb-accent)"
                >
                  {allCollapsed ? <ChevronsUpDown size={16} strokeWidth={1.5} aria-hidden /> : <ChevronsDownUp size={16} strokeWidth={1.5} aria-hidden />}
                </button>
              ) : (
                <span className="w-8 shrink-0" aria-hidden />
              )}
              <bdi dir="ltr" className="truncate">{cornerText(level)}</bdi>
            </div>
            {headerCells(level)}
          </div>
        ))}

        {displayRows.map((row) => (
          <div key={row.key} role="row" className="contents">
            <div
              role="rowheader"
              className={cn(
                "sticky start-0 z-10 flex h-10 items-center border-b border-border-subtle ps-2 pe-3",
                row.children.length ? "bg-(--pb-subtotal)" : "bg-surface",
              )}
            >
              {row.children.length ? (
                <button
                  type="button"
                  aria-expanded={!collapsed.has(row.key)}
                  onClick={() => onToggleGroup(row.key)}
                  className="flex h-8 w-full items-center gap-2 rounded-[13px] ps-1 text-start font-medium text-(--pb-label) outline-none transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-(--pb-accent)"
                  style={{ paddingInlineStart: 4 + row.depth * 16 }}
                >
                  <ChevronDown
                    size={16}
                    strokeWidth={1.5}
                    aria-hidden
                    className={cn("shrink-0 transition-transform duration-200", collapsed.has(row.key) && "-rotate-90 rtl:rotate-90")}
                  />
                  <bdi dir="ltr" className="truncate">{row.label}</bdi>
                </button>
              ) : (
                <span className="truncate" style={{ paddingInlineStart: 16 + row.depth * 16 }}>
                  <bdi dir="ltr">{row.label}</bdi>
                </span>
              )}
            </div>
            {leaves.flatMap((leaf) => values.map((_, vi) => cell(row, leaf, vi)))}
            {values.map((_, vi) => cell(row, null, vi))}
          </div>
        ))}

        <div role="row" className="contents">
          <div role="rowheader" className="sticky bottom-0 start-0 z-20 flex h-10 items-center bg-surface ps-[14px] pe-3 font-medium">
            Grand total
          </div>
          {leaves.flatMap((leaf) =>
            values.map((chip, vi) => {
              const field = fieldById(fields, chip.field);
              const text = formatValue(aggregate(records, layout, [], leaf.path, chip, field), chip, field);
              return (
                <div key={`g-${leaf.key}-${vi}`} role="cell" className="sticky bottom-0 z-10 flex h-10 items-center justify-end bg-surface pe-3 font-medium">
                  <span dir="ltr" className="tabular-nums">{text}</span>
                </div>
              );
            }),
          )}
          {values.map((chip, vi) => {
            const field = fieldById(fields, chip.field);
            const text = formatValue(aggregate(records, layout, [], [], chip, field), chip, field);
            return (
              <div key={`g-total-${vi}`} role="cell" className="sticky bottom-0 z-10 flex h-10 items-center justify-end bg-surface pe-3 font-medium">
                <span dir="ltr" className="tabular-nums">{text}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
