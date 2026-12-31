import {
  aggregate, columnLeaves, columnTree, fieldById, flattenRows, formatValue, rowTree,
} from "./engine";
import type { PivotField, PivotLayout, PivotRecord } from "./types";

export function buildCsv(
  layout: PivotLayout,
  fields: PivotField[],
  records: PivotRecord[],
  collapsed: Set<string>,
): string {
  const rows = flattenRows(rowTree(layout, fields, records), collapsed);
  const leaves = columnLeaves(columnTree(layout, fields, records));
  const value = (rowPath: string[], colPath: string[], chip: (typeof layout.values)[number]) =>
    formatValue(aggregate(records, layout, rowPath, colPath, chip, fieldById(fields, chip.field)), chip, fieldById(fields, chip.field));
  const head = [
    layout.rows.map((c) => fieldById(fields, c.field).label).join(" / ") || "Total",
    ...leaves.flatMap((leaf) => layout.values.map((chip) => `${leaf.label} ${fieldById(fields, chip.field).label}`)),
    ...layout.values.map((chip) => `Total ${fieldById(fields, chip.field).label}`),
  ];
  const line = (label: string, rowPath: string[]) => [
    label,
    ...leaves.flatMap((leaf) => layout.values.map((chip) => value(rowPath, leaf.path, chip))),
    ...layout.values.map((chip) => value(rowPath, [], chip)),
  ];
  return [head, ...rows.map((r) => line(r.path.join(" / "), r.path)), line("Grand total", [])]
    .map((r) => r.map((c) => `"${String(c).replaceAll('"', '""')}"`).join(","))
    .join("\n");
}
