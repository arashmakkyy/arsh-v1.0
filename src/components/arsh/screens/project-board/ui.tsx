import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { Check } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "./cn";
import { PEOPLE } from "./data";
import { orbFor } from "./orbs";

export const FOCUS = "outline-none focus-visible:ring-2 focus-visible:ring-focus/60";
export const ICON_BTN = `grid size-8 shrink-0 place-items-center rounded-xl text-secondary transition-colors hover:bg-surface-muted hover:text-foreground ${FOCUS}`;
export const TEXT_BTN = `inline-flex h-8 shrink-0 items-center gap-1.5 rounded-xl px-3 text-[13px] leading-[18.2px] transition-colors ${FOCUS}`;

export function Orb({ person, size = 24, className }: { person: string; size?: number; className?: string }) {
  return (
    <span aria-hidden="true" title={PEOPLE[person]?.name}
      className={cn("block shrink-0 rounded-full bg-surface-muted", className)}
      style={{ width: size, height: size, background: orbFor(person),
        boxShadow: "inset 0 0 0 1px color-mix(in oklab, var(--foreground) 8%, transparent)" }} />
  );
}

export function Segmented<T extends string>({ value, options, onChange, label, className, fixed }: {
  value: T; options: Array<{ value: T; label: ReactNode }>;
  onChange: (v: T) => void; label: string; className?: string; fixed?: boolean;
}) {
  return (
    <div role="tablist" aria-label={label}
      className={cn("inline-flex shrink-0 items-center gap-0.5 rounded-[14px] border border-border-subtle bg-surface-muted/60 p-1", className)}>
      {options.map((o) => (
        <button key={o.value} type="button" role="tab" aria-selected={value === o.value}
          onClick={() => onChange(o.value)}
          className={cn("inline-flex h-8 items-center gap-1.5 rounded-[11px] px-3.5 text-[13px] leading-[18.2px] transition-colors", fixed && "w-[88px] justify-center px-0",
            FOCUS, value === o.value
              ? "bg-surface text-foreground shadow-[0_1px_2px_color-mix(in_oklab,var(--foreground)_10%,transparent)]"
              : "text-muted hover:text-foreground")}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

export interface MenuOption { value: string; label: ReactNode; sub?: string; icon?: ReactNode }

/** Reference popover menu: white card, 34px rows, check on the selected row. */
export function PickMenu({ trigger, options, value, onPick, align = "start", width = 230, label, header }: {
  trigger: ReactNode; options: MenuOption[]; value?: string;
  onPick: (v: string) => void; align?: "start" | "end"; width?: number; label: string;
  header?: ReactNode;
}) {
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>{trigger}</DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content align={align} sideOffset={6} collisionPadding={8} aria-label={label}
          className="z-50 rounded-2xl border border-border bg-surface p-1.5 shadow-[0_12px_32px_color-mix(in_oklab,var(--foreground)_14%,transparent)] outline-none"
          style={{ width }}>
          {header}
          {options.map((o) => (
            <DropdownMenu.Item key={o.value} onSelect={() => onPick(o.value)}
              className={cn("flex cursor-pointer items-center gap-2.5 rounded-[10px] px-2.5 text-[13px] leading-[18.2px] text-foreground outline-none data-[highlighted]:bg-surface-muted", o.sub ? "py-[5px]" : "py-2",
                value === o.value && "bg-surface-muted")}>
              {o.icon}
              <span className="min-w-0 flex-1">
                <span className="block truncate">{o.label}</span>
                {o.sub ? <span className="block text-xs leading-4 text-muted">{o.sub}</span> : null}
              </span>
              {value === o.value ? <Check size={14} strokeWidth={1.8} className="shrink-0 text-secondary" aria-hidden="true" /> : null}
            </DropdownMenu.Item>
          ))}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
