import {
  ArrowLeft, ArrowRight, ChartColumn, Columns3, Eye, Filter, Rows3,
  SlidersHorizontal, TableProperties, X, type LucideIcon,
} from "lucide-react";
import { dimensionValues, fieldById } from "./engine";
import { MenuAction, MenuCheck, MenuHeading, MenuSep } from "./parts";
import {
  AGG_LABELS, type Agg, type Lane, type PivotChip, type PivotExclusions,
  type PivotField, type PivotRecord,
} from "./types";

export const LANE_ICONS: Record<Lane, LucideIcon> = {
  filters: Filter, columns: Columns3, rows: Rows3, values: ChartColumn,
};

interface MenuProps {
  fields: PivotField[];
  records: PivotRecord[];
  exclusions: PivotExclusions;
  onAdd: (fieldId: string, lane: Lane, agg?: Agg) => void;
  onMove: (lane: Lane, chip: PivotChip, target: Lane) => void;
  onRemove: (lane: Lane, chip: PivotChip) => void;
  onUpdate: (lane: Lane, chip: PivotChip, patch: Partial<PivotChip>, message: string) => void;
  onReorder: (lane: Lane, chip: PivotChip, delta: number) => void;
  onExclusions: (next: PivotExclusions, message: string) => void;
}

export function FieldMenu({ field, onAdd }: { field: PivotField } & Pick<MenuProps, "onAdd">) {
  if (field.kind === "measure") {
    return (
      <>
        <MenuHeading>Add to values as</MenuHeading>
        {(field.aggs ?? ["sum"]).map((agg) => (
          <MenuAction key={agg} icon={ChartColumn} onSelect={() => onAdd(field.id, "values", agg)}>
            {AGG_LABELS[agg]}
          </MenuAction>
        ))}
      </>
    );
  }
  return (
    <>
      <MenuHeading>Add to</MenuHeading>
      {(["rows", "columns", "filters"] as Lane[]).map((lane) => (
        <MenuAction key={lane} icon={LANE_ICONS[lane]} onSelect={() => onAdd(field.id, lane)}>
          {lane[0]!.toUpperCase() + lane.slice(1)}
        </MenuAction>
      ))}
    </>
  );
}

export function ChipMenu({ lane, chip, ...props }: { lane: Lane; chip: PivotChip } & MenuProps) {
  const { fields, records, exclusions, onMove, onRemove, onUpdate, onReorder, onExclusions } = props;
  const field = fieldById(fields, chip.field);
  const moveItems = (targets: Lane[]) => targets.map((target) => (
    <MenuAction key={target} icon={TableProperties} onSelect={() => onMove(lane, chip, target)}>
      Move to {target}
    </MenuAction>
  ));

  if (lane === "values") {
    const agg = chip.agg ?? field.aggs?.[0] ?? "sum";
    return (
      <>
        <MenuHeading>Summarize by</MenuHeading>
        {(field.aggs ?? ["sum"]).map((a) => (
          <MenuCheck
            key={a}
            icon={ChartColumn}
            checked={agg === a}
            onSelect={() => onUpdate(lane, chip, { agg: a }, `${field.label} summarized by ${AGG_LABELS[a].toLowerCase()}`)}
          >
            {AGG_LABELS[a]}
          </MenuCheck>
        ))}
        <MenuSep />
        <MenuCheck
          icon={ChartColumn}
          checked={Boolean(chip.heat)}
          onSelect={() => onUpdate(lane, chip, { heat: !chip.heat }, `Heat shading ${chip.heat ? "off" : "on"}`)}
        >
          Heat shading
        </MenuCheck>
        <MenuSep />
        <MenuAction icon={X} danger onSelect={() => onRemove(lane, chip)}>Remove</MenuAction>
      </>
    );
  }

  if (lane === "filters") {
    const hidden = exclusions[chip.field] ?? [];
    return (
      <>
        <MenuHeading>Show {field.label.toLowerCase()}</MenuHeading>
        {dimensionValues(field, records).map((value) => (
          <MenuCheck
            key={value}
            icon={SlidersHorizontal}
            checked={!hidden.includes(value)}
            onSelect={() => onExclusions(
              {
                ...exclusions,
                [chip.field]: hidden.includes(value) ? hidden.filter((v) => v !== value) : [...hidden, value],
              },
              `${value} ${hidden.includes(value) ? "shown" : "hidden"}`,
            )}
          >
            {value}
          </MenuCheck>
        ))}
        <MenuAction
          icon={Eye}
          disabled={!hidden.length}
          onSelect={() => onExclusions({ ...exclusions, [chip.field]: [] }, `All ${field.label.toLowerCase()} shown`)}
        >
          Show all
        </MenuAction>
        <MenuSep />
        {moveItems(["rows", "columns"])}
        <MenuSep />
        <MenuAction icon={X} danger onSelect={() => onRemove(lane, chip)}>Remove</MenuAction>
      </>
    );
  }

  return (
    <>
      <MenuAction icon={ArrowLeft} onSelect={() => onReorder(lane, chip, -1)}>Move left</MenuAction>
      <MenuAction icon={ArrowRight} onSelect={() => onReorder(lane, chip, 1)}>Move right</MenuAction>
      {moveItems(lane === "rows" ? ["columns", "filters"] : ["rows", "filters"])}
      <MenuSep />
      <MenuAction icon={X} danger onSelect={() => onRemove(lane, chip)}>Remove</MenuAction>
    </>
  );
}
