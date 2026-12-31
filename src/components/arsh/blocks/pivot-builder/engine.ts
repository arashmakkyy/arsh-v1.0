import type { Agg, PivotChip, PivotExclusions, PivotField, PivotLayout, PivotRecord } from "./types";

export interface PivotNode {
  key: string;
  label: string;
  path: string[];
  depth: number;
  children: PivotNode[];
  /** True for the pseudo-leaf that carries a parent subtotal in columns. */
  subtotal?: boolean;
}

export function fieldById(fields: PivotField[], id: string): PivotField {
  return fields.find((f) => f.id === id) ?? { id, label: id, kind: "dimension" };
}

export function dimensionValues(field: PivotField, records: PivotRecord[]): string[] {
  if (field.values?.length) return field.values;
  return [...new Set(records.map((r) => String(r[field.id] ?? "")))].sort();
}

export function filterRecords(
  records: PivotRecord[],
  layout: PivotLayout,
  exclusions: PivotExclusions,
): PivotRecord[] {
  const active = layout.filters
    .map((chip) => [chip.field, exclusions[chip.field] ?? []] as const)
    .filter(([, hidden]) => hidden.length > 0);
  if (!active.length) return records;
  return records.filter((r) => active.every(([id, hidden]) => !hidden.includes(String(r[id] ?? ""))));
}

function buildTree(
  chips: PivotChip[],
  fields: PivotField[],
  records: PivotRecord[],
  depth: number,
  path: string[],
): PivotNode[] {
  if (depth >= chips.length) return [];
  const field = fieldById(fields, chips[depth]!.field);
  const present = new Set(records.map((r) => String(r[field.id] ?? "")));
  return dimensionValues(field, records)
    .filter((v) => present.has(v))
    .map((value) => {
      const nextPath = [...path, value];
      const subset = records.filter((r) => String(r[field.id] ?? "") === value);
      return {
        key: nextPath.join("\u0001"),
        label: value,
        path: nextPath,
        depth,
        children: buildTree(chips, fields, subset, depth + 1, nextPath),
      };
    });
}

export function rowTree(layout: PivotLayout, fields: PivotField[], records: PivotRecord[]): PivotNode[] {
  return buildTree(layout.rows, fields, records, 0, []);
}

export function columnTree(layout: PivotLayout, fields: PivotField[], records: PivotRecord[]): PivotNode[] {
  return buildTree(layout.columns, fields, records, 0, []);
}

/** Column leaves in display order, with a subtotal leaf after each group. */
export function columnLeaves(nodes: PivotNode[]): PivotNode[] {
  const leaves: PivotNode[] = [];
  const walk = (node: PivotNode) => {
    if (!node.children.length) {
      leaves.push(node);
      return;
    }
    node.children.forEach(walk);
    leaves.push({ ...node, key: `${node.key}\u0002total`, label: `${node.label} total`, children: [], subtotal: true });
  };
  nodes.forEach(walk);
  return leaves;
}

/** Row nodes in display order: a parent (subtotal) row precedes its children. */
export function flattenRows(nodes: PivotNode[], collapsed: Set<string>): PivotNode[] {
  const rows: PivotNode[] = [];
  const walk = (node: PivotNode) => {
    rows.push(node);
    if (!collapsed.has(node.key)) node.children.forEach(walk);
  };
  nodes.forEach(walk);
  return rows;
}

function matches(record: PivotRecord, chips: PivotChip[], path: string[]): boolean {
  return path.every((value, i) => String(record[chips[i]!.field] ?? "") === value);
}

export function aggregate(
  records: PivotRecord[],
  layout: PivotLayout,
  rowPath: string[],
  colPath: string[],
  chip: PivotChip,
  field: PivotField,
): number {
  const cell = records.filter((r) => matches(r, layout.rows, rowPath) && matches(r, layout.columns, colPath));
  return aggregateRecords(cell, records, chip, field);
}

export function aggregateRecords(
  cell: PivotRecord[],
  all: PivotRecord[],
  chip: PivotChip,
  field: PivotField,
): number {
  const agg: Agg = chip.agg ?? field.aggs?.[0] ?? "sum";
  const numeric = cell.map((r) => Number(r[field.id])).filter((n) => Number.isFinite(n));
  switch (agg) {
    case "count":
      return cell.length;
    case "distinct":
      return new Set(cell.map((r) => String(r[field.id] ?? ""))).size;
    case "average":
      return numeric.length ? numeric.reduce((a, b) => a + b, 0) / numeric.length : 0;
    case "percent": {
      if (field.format === "text") return all.length ? cell.length / all.length : 0;
      const total = all.reduce((s, r) => s + (Number(r[field.id]) || 0), 0);
      return total ? numeric.reduce((a, b) => a + b, 0) / total : 0;
    }
    default:
      return numeric.reduce((a, b) => a + b, 0);
  }
}

const int = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });

export function formatValue(value: number, chip: PivotChip, field: PivotField): string {
  const agg: Agg = chip.agg ?? field.aggs?.[0] ?? "sum";
  if (agg === "percent") return `${(value * 100).toFixed(1)}%`;
  if (agg === "count" || agg === "distinct") return int.format(Math.round(value));
  if (field.format === "currency") return `$${int.format(Math.round(value))}`;
  if (field.format === "percent") return `${(value * 100).toFixed(1)}%`;
  return agg === "average" ? value.toFixed(1) : int.format(Math.round(value));
}

/** Heat opacity: linear between the smallest and largest shaded cell. */
export function heatOpacity(value: number, min: number, max: number): number {
  if (max <= min) return 0.08;
  return 0.08 + 0.92 * ((value - min) / (max - min));
}
