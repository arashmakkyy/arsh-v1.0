import { createContext, useContext, type ReactNode } from "react";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import * as Popover from "@radix-ui/react-popover";
import * as Tooltip from "@radix-ui/react-tooltip";
import { Check } from "lucide-react";
import { menuItem, menuSurface } from "../classes";

const LayerContext = createContext<HTMLElement | null>(null);
export const LayerProvider = LayerContext.Provider;
export function useLayer() {
  return useContext(LayerContext);
}

export function Tip({ label, children }: { label: string; children: ReactNode }) {
  const layer = useLayer();
  return (
    <Tooltip.Root>
      <Tooltip.Trigger asChild>{children}</Tooltip.Trigger>
      <Tooltip.Portal container={layer ?? undefined}>
        <Tooltip.Content
          sideOffset={6}
          className="z-[70] rounded-[8px] bg-control-on px-2 py-1 text-xs font-medium text-control-glyph shadow-floating"
        >
          {label}
        </Tooltip.Content>
      </Tooltip.Portal>
    </Tooltip.Root>
  );
}

export interface MenuEntry {
  label: string;
  icon?: ReactNode;
  onSelect: () => void;
  checked?: boolean;
}

export function Menu({
  trigger,
  entries,
  align = "end",
}: {
  trigger: ReactNode;
  entries: MenuEntry[];
  align?: "start" | "end";
}) {
  const layer = useLayer();
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>{trigger}</DropdownMenu.Trigger>
      <DropdownMenu.Portal container={layer ?? undefined}>
        <DropdownMenu.Content align={align} sideOffset={6} className={menuSurface}>
          {entries.map((entry) => (
            <DropdownMenu.Item key={entry.label} className={menuItem} onSelect={entry.onSelect}>
              {entry.icon}
              <span className="flex-1">{entry.label}</span>
              {entry.checked ? <Check className="size-4 shrink-0 text-accent-strong dark:text-accent" aria-hidden /> : null}
            </DropdownMenu.Item>
          ))}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}

export function Pop({
  trigger,
  children,
  open,
  onOpenChange,
  align = "start",
}: {
  trigger: ReactNode;
  children: ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  align?: "start" | "end";
}) {
  const layer = useLayer();
  return (
    <Popover.Root open={open} onOpenChange={onOpenChange}>
      <Popover.Trigger asChild>{trigger}</Popover.Trigger>
      <Popover.Portal container={layer ?? undefined}>
        <Popover.Content align={align} sideOffset={6} className={menuSurface}>
          {children}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
