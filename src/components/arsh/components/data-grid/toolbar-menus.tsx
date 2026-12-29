import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { Check, Columns3, Pin, Rows3 } from "lucide-react";
import { MENU_CLASS, MENU_ITEM_CLASS, TOOL_BTN_CLASS, TypeIcon } from "./shared";
import type { GridState } from "./use-grid-state";
import type { DataGridDensity } from "./types";

const DENSITIES: { value: DataGridDensity; label: string }[] = [
  { value: "compact", label: "Compact" },
  { value: "standard", label: "Standard" },
  { value: "comfortable", label: "Comfortable" },
];

export function ColumnsMenu({ grid }: { grid: GridState }) {
  const { props } = grid;
  return (
  <DropdownMenu.Root>
    <DropdownMenu.Trigger asChild>
      <button type="button" aria-label="Columns" title="Columns" className={TOOL_BTN_CLASS}>
        <Columns3 />
      </button>
    </DropdownMenu.Trigger>
    <DropdownMenu.Portal>
      <DropdownMenu.Content className={MENU_CLASS} align="end" sideOffset={6}>
        {props.columns.map((col) => {
          const visible = !grid.hidden.includes(col.key);
          return (
            <DropdownMenu.CheckboxItem
              key={col.key}
              className={MENU_ITEM_CLASS}
              checked={visible}
              onCheckedChange={(on) =>
                grid.setHidden(on ? grid.hidden.filter((k) => k !== col.key) : [...grid.hidden, col.key])
              }
              onSelect={(e) => e.preventDefault()}
            >
              <TypeIcon type={col.type} />
              <span className="flex-1">{col.label}</span>
              {grid.pinned.includes(col.key) && <Pin className="size-3 text-muted" aria-label="Pinned" />}
              {visible && <Check className="size-3.5" />}
            </DropdownMenu.CheckboxItem>
          );
        })}
        <DropdownMenu.Separator className="mx-2 my-1.5 h-px bg-border-subtle" />
        <DropdownMenu.Item
          className={`${MENU_ITEM_CLASS} text-secondary`}
          disabled={grid.hidden.length === 0}
          onSelect={() => grid.setHidden([])}
        >
          <Columns3 /> Show all columns
        </DropdownMenu.Item>
      </DropdownMenu.Content>
    </DropdownMenu.Portal>
  </DropdownMenu.Root>
  );
}

export function DensityMenu({ grid }: { grid: GridState }) {
  return (
  <DropdownMenu.Root>
    <DropdownMenu.Trigger asChild>
      <button
        type="button"
        aria-label={`Row density, ${grid.density}`}
        title="Row density"
        className={TOOL_BTN_CLASS}
      >
        <Rows3 />
      </button>
    </DropdownMenu.Trigger>
    <DropdownMenu.Portal>
      <DropdownMenu.Content className={MENU_CLASS} align="end" sideOffset={6}>
        <DropdownMenu.RadioGroup value={grid.density} onValueChange={(v) => grid.setDensity(v as DataGridDensity)}>
          {DENSITIES.map((d) => (
            <DropdownMenu.RadioItem key={d.value} value={d.value} className={MENU_ITEM_CLASS}>
              <Rows3 />
              <span className="flex-1">{d.label}</span>
              {grid.density === d.value && <Check className="size-3.5" />}
            </DropdownMenu.RadioItem>
          ))}
        </DropdownMenu.RadioGroup>
      </DropdownMenu.Content>
    </DropdownMenu.Portal>
  </DropdownMenu.Root>
  );
}
