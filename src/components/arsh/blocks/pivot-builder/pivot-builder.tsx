"use client";

import { ArrowLeftRight, Download } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useMemo, useRef, useState } from "react";
import { cn } from "./cn";
import { buildCsv } from "./csv";
import { pivotFields, pivotOrders, starterLayout } from "./data";
import { dimensionValues, fieldById, filterRecords, rowTree } from "./engine";
import { ChipMenu, FieldMenu } from "./menus";
import { motionTokens, pickTransition } from "./motion";
import { EmptyTableIcon, FieldPill, LaneChip } from "./parts";
import { PivotTable } from "./table";
import { usePivotDrag, type DragPayload } from "./use-drag";
import {
  AGG_LABELS, type Agg, type Lane, type PivotBuilderProps, type PivotChip,
  type PivotExclusions, type PivotLayout,
} from "./types";

const LANES: Array<{ id: Lane; label: string; empty: string }> = [
  { id: "filters", label: "Filters", empty: "Drop a dimension to filter" },
  { id: "columns", label: "Columns", empty: "Drop a dimension" },
  { id: "rows", label: "Rows", empty: "Drop a dimension" },
  { id: "values", label: "Values", empty: "Drop a measure" },
];


export function PivotBuilder({
  records = pivotOrders, fields = pivotFields, defaultLayout = starterLayout,
  defaultExclusions = {}, title = "Sales pivot",
  description = "Ridgeline Coffee orders, January to December 2025",
  fileName = "ridgeline-sales-pivot.csv", onLayoutChange, className,
}: PivotBuilderProps) {
  const reduced = useReducedMotion();
  const [layout, setLayout] = useState<PivotLayout>(defaultLayout);
  const [exclusions, setExclusions] = useState<PivotExclusions>(defaultExclusions);
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set());
  const [swaps, setSwaps] = useState(0);
  const [announce, setAnnounce] = useState("");
  const idRef = useRef(0);


  const commit = (next: PivotLayout, message: string) => {
    setLayout(next); clearPreview(); setAnnounce(message); onLayoutChange?.(next);
  };

  const moveTo = (base: PivotLayout, payload: DragPayload, lane: Lane, index?: number, agg?: Agg): PivotLayout | null => {
    const field = fieldById(fields, payload.field);
    if ((field.kind === "measure") !== (lane === "values")) return null;
    const next: PivotLayout = { filters: [...base.filters], columns: [...base.columns], rows: [...base.rows], values: [...base.values] };
    let chip: PivotChip | undefined;
    if (payload.chipId) {
      for (const l of LANES) {
        const i = next[l.id].findIndex((c) => c.id === payload.chipId);
        if (i >= 0) chip = next[l.id].splice(i, 1)[0];
      }
    } else if (field.kind === "dimension") {
      for (const l of LANES) next[l.id] = next[l.id].filter((c) => c.field !== field.id);
    }
    chip ??= { id: `${lane[0]}-${field.id}-${++idRef.current}`, field: field.id,
      ...(lane === "values" ? { agg: agg ?? field.aggs?.[0] ?? "sum", heat: false } : {}) };
    if (agg && lane === "values") chip = { ...chip, agg };
    next[lane].splice(index === undefined ? next[lane].length : Math.max(0, Math.min(index, next[lane].length)), 0, chip);
    return next;
  };

  const removeChip = (lane: Lane, chip: PivotChip) =>
    commit({ ...layout, [lane]: layout[lane].filter((c) => c.id !== chip.id) },
      `${fieldById(fields, chip.field).label} removed`);
  const updateChip = (lane: Lane, chip: PivotChip, patch: Partial<PivotChip>, message: string) =>
    commit({ ...layout, [lane]: layout[lane].map((c) => (c.id === chip.id ? { ...c, ...patch } : c)) }, message);
  const reorder = (lane: Lane, chip: PivotChip, delta: number) => {
    const list = [...layout[lane]];
    const i = list.findIndex((c) => c.id === chip.id);
    if (i + delta < 0 || i + delta >= list.length) return;
    [list[i], list[i + delta]] = [list[i + delta]!, list[i]!];
    commit({ ...layout, [lane]: list }, `${fieldById(fields, chip.field).label} moved`);
  };
  const addField = (fieldId: string, lane: Lane, agg?: Agg) => {
    const next = moveTo(layout, { field: fieldId }, lane, undefined, agg);
    if (next) commit(next, `${fieldById(fields, fieldId).label} moved to ${lane}`);
  };
  const moveChip = (lane: Lane, chip: PivotChip, target: Lane) => {
    const next = moveTo(layout, { field: chip.field, fromLane: lane, chipId: chip.id }, target);
    if (next) commit(next, `${fieldById(fields, chip.field).label} moved to ${target}`);
  };

  const { preview, dragLane, dragProps, laneDropProps, clearPreview } =
    usePivotDrag({ layout, fields, moveTo, commit, removeChip });
  const shown = preview ?? layout;
  const filtered = useMemo(() => filterRecords(records, shown, exclusions), [records, shown, exclusions]);
  const isEmpty = !shown.values.length || (!shown.rows.length && !shown.columns.length);
  const isCleared = LANES.every((l) => !shown[l.id].length);
  const placedIn = (fieldId: string) => LANES.find((l) => shown[l.id].some((c) => c.field === fieldId))?.label;

  const exportCsv = () => {
    const url = URL.createObjectURL(new Blob([buildCsv(shown, fields, filtered, collapsed)], { type: "text/csv" }));
    const a = document.createElement("a");
    a.href = url; a.download = fileName; a.click();
    URL.revokeObjectURL(url);
    setAnnounce(`Exported ${fileName}`);
  };

  const chipMeta = (lane: Lane, chip: PivotChip) => {
    const field = fieldById(fields, chip.field);
    if (lane === "values") return AGG_LABELS[chip.agg ?? field.aggs?.[0] ?? "sum"];
    if (lane === "filters") {
      const hidden = exclusions[chip.field]?.length ?? 0;
      const total = dimensionValues(field, records).length;
      return hidden ? `${total - hidden} of ${total}` : "All";
    }
    return undefined;
  };

  const allKeys = useMemo(() => {
    const keys: string[] = [];
    const walk = (nodes: ReturnType<typeof rowTree>) =>
      nodes.forEach((n) => { if (n.children.length) { keys.push(n.key); walk(n.children); } });
    walk(rowTree(shown, fields, filtered));
    return keys;
  }, [shown, fields, filtered]);
  const allCollapsed = allKeys.length > 0 && allKeys.every((k) => collapsed.has(k));
  const menuProps = {
    fields, records, exclusions, onAdd: addField, onMove: moveChip, onRemove: removeChip,
    onUpdate: updateChip, onReorder: reorder,
    onExclusions: (next: PivotExclusions, message: string) => { setExclusions(next); setAnnounce(message); },
  };
  const actionCls = "flex h-8 items-center gap-2 rounded-[13px] px-3 font-medium text-(--pb-label) outline-none transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-(--pb-accent) disabled:pointer-events-none disabled:text-(--pb-muted)";

  return (
    <section className={cn(
      "@container overflow-hidden rounded-3xl border border-border bg-surface text-[13px] leading-[18.85px] tracking-[-0.065px] text-foreground",
      "[--pb-accent:var(--accent)] [--pb-label:color-mix(in_oklab,var(--foreground)_66%,var(--surface))] [--pb-muted:color-mix(in_oklab,var(--foreground)_56.5%,var(--surface))]",
      "[--pb-lane:color-mix(in_oklab,var(--foreground)_3%,var(--surface))] [--pb-subtotal:color-mix(in_oklab,var(--foreground)_2%,var(--surface))]",
      "[--pb-heat:color-mix(in_oklab,var(--accent)_34%,transparent)] [--pb-heat-mark:color-mix(in_oklab,var(--accent)_55%,var(--surface))]",
      "dark:[--pb-accent:oklch(from_var(--accent)_calc(l_+_0.17)_calc(c_-_0.01)_h)] dark:[--pb-label:color-mix(in_oklab,var(--foreground)_74%,var(--surface))] dark:[--pb-muted:color-mix(in_oklab,var(--foreground)_61%,var(--surface))]",
      "dark:[--pb-heat:oklch(from_var(--accent)_calc(l_+_0.05)_c_h_/_0.48)]",
      className,
    )}>
      <header className="flex flex-wrap items-center gap-x-6 gap-y-3 border-b border-border-subtle px-4 py-3.5 @min-[640px]:px-5 @min-[640px]:py-4">
        <div className="min-w-0 flex-1">
          <h2 className="font-[family-name:var(--font-display)] text-[15px] leading-[16.5px] font-medium tracking-[-0.45px]">{title}</h2>
          {description && <p className="mt-[2px] text-[12px] leading-[17.4px] text-(--pb-muted)"><bdi dir="ltr">{description}</bdi></p>}
        </div>
        <div className="flex items-center gap-1">
          <button type="button" disabled={isCleared} className={actionCls} onClick={() => {
            setSwaps((s) => s + 1);
            commit({ ...layout, rows: layout.columns, columns: layout.rows }, "Rows and columns swapped");
          }}>
            <motion.span animate={{ rotate: reduced ? 0 : swaps * 180 }} transition={pickTransition(reduced, motionTokens.spring.smooth)} className="flex">
              <ArrowLeftRight size={16} strokeWidth={1.5} aria-hidden />
            </motion.span>
            Swap
          </button>
          <button type="button" disabled={isCleared} className={actionCls} onClick={() => { setExclusions({}); commit({ filters: [], columns: [], rows: [], values: [] }, "Pivot cleared"); }}>Clear</button>
          <button type="button" disabled={isEmpty} onClick={exportCsv} className={cn(actionCls, "border border-border-subtle", isEmpty ? "bg-(--pb-lane) text-(--pb-muted)" : "bg-surface text-foreground")}>
            <Download size={16} strokeWidth={1.5} aria-hidden /> Export CSV
          </button>
        </div>
      </header>

      <div className="@min-[880px]:flex">
        <div className="grid gap-x-6 gap-y-3 border-b border-border-subtle px-4 py-3.5 @min-[640px]:grid-cols-2 @min-[640px]:px-5 @min-[880px]:w-56 @min-[880px]:shrink-0 @min-[880px]:grid-cols-1 @min-[880px]:border-e @min-[880px]:border-b-0">
          {(["dimension", "measure"] as const).map((kind) => (
            <div key={kind} className="flex flex-col gap-1">
              <h3 className="pb-1 font-[family-name:var(--font-display)] text-[12px] leading-[13.2px] tracking-[-0.36px] text-(--pb-muted)">
                {kind === "dimension" ? "Dimensions" : "Measures"}
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {fields.filter((f) => f.kind === kind).map((field) => (
                  <FieldPill key={field.id} field={field} placedIn={placedIn(field.id)}
                    menu={<FieldMenu field={field} onAdd={addField} />} {...dragProps({ field: field.id })} />
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="flex min-w-0 flex-1 flex-col gap-4 px-4 pt-3.5 pb-4 [--pb-row-w:168px] [--pb-col-w:116px] @min-[640px]:px-5 @min-[640px]:pt-4 @min-[640px]:pb-5 @min-[640px]:[--pb-row-w:178px] @min-[640px]:[--pb-col-w:108px]">
          <div className="grid gap-2 @min-[640px]:grid-cols-2">
            {LANES.map((lane) => (
              <div key={lane.id} {...laneDropProps(lane.id)} className={cn(
                "flex min-h-12 flex-col gap-1 rounded-[14px] border border-border-subtle bg-(--pb-lane) p-1.5 transition-shadow @min-[640px]:flex-row @min-[640px]:gap-2",
                dragLane === lane.id && "shadow-[inset_0_0_0_1.5px_var(--pb-accent)]",
              )}>
                <span className="shrink-0 ps-1.5 pt-0.5 text-[12px] leading-[17.4px] text-(--pb-label) @min-[640px]:w-[60px] @min-[640px]:pt-[7px] @min-[640px]:text-[13px] @min-[640px]:leading-[18.85px]">{lane.label}</span>
                <div className="flex flex-1 flex-wrap items-center gap-1.5">
                  {shown[lane.id].length ? shown[lane.id].map((chip) => (
                    <span key={chip.id} data-chip className="contents">
                      <LaneChip label={fieldById(fields, chip.field).label} meta={chipMeta(lane.id, chip)}
                        heat={lane.id === "values" && chip.heat}
                        menu={<ChipMenu lane={lane.id} chip={chip} {...menuProps} />}
                        onKeyDown={(e) => {
                          if (e.key === "Delete" || e.key === "Backspace") { e.preventDefault(); removeChip(lane.id, chip); }
                          if (e.altKey && (e.key === "ArrowLeft" || e.key === "ArrowRight")) {
                            e.preventDefault();
                            const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
                            reorder(lane.id, chip, (e.key === "ArrowRight") !== rtl ? 1 : -1);
                          }
                        }}
                        {...dragProps({ field: chip.field, fromLane: lane.id, chipId: chip.id })} />
                    </span>
                  )) : <span className="ps-1.5 text-(--pb-muted) @min-[640px]:ms-[22px] @min-[640px]:ps-0">{lane.empty}</span>}
                </div>
              </div>
            ))}
          </div>

          <div className="overflow-hidden rounded-[14px] border border-border bg-surface">
            {isEmpty ? (
              <div className="flex h-[320px] flex-col items-center justify-center px-6 text-center">
                <EmptyTableIcon className="text-(--pb-accent)" />
                <p className="mt-3 font-[family-name:var(--font-display)] text-[14px] leading-[15.4px] font-medium tracking-[-0.42px]">Place a field to build the pivot</p>
                <p className="mt-1 max-w-[288px] text-balance text-(--pb-muted)">Drag a dimension into Rows or Columns and a measure into Values. Subtotals and a grand total appear as you go.</p>
                <button type="button" onClick={() => commit(defaultLayout, "Starter layout restored")} className={cn(actionCls, "mt-4 border border-border-subtle bg-surface text-foreground")}>Use starter layout</button>
              </div>
            ) : (
              <PivotTable layout={shown} fields={fields} records={filtered} collapsed={collapsed}
                allCollapsed={allCollapsed}
                onToggleGroup={(key) => setCollapsed((prev) => {
                  const next = new Set(prev);
                  if (next.has(key)) next.delete(key); else next.add(key);
                  return next;
                })}
                onToggleAll={() => setCollapsed(allCollapsed ? new Set() : new Set(allKeys))} />
            )}
            <div className="flex min-h-10 flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-border-subtle px-3.5 py-2 text-[12px] leading-[17.4px] text-(--pb-muted)">
              <span dir="ltr" className="tabular-nums">{filtered.length.toLocaleString("en-US")} {records === pivotOrders ? "orders" : "records"}</span>
              {shown.values.filter((c) => c.heat).map((chip) => (
                <span key={chip.id} className="flex items-center gap-3">
                  <bdi dir="ltr">{fieldById(fields, chip.field).label}</bdi>
                  <span className="flex items-center gap-1.5">Low
                    <span aria-hidden className="flex gap-[2px]">
                      {[0.08, 0.31, 0.54, 0.77, 1].map((o) => (
                        <span key={o} className="h-2 w-3.5 rounded-[2px] bg-(--pb-heat)" style={{ opacity: o }} />
                      ))}
                    </span>High
                  </span>
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
      <p aria-live="polite" className="sr-only">{announce}</p>
    </section>
  );
}
