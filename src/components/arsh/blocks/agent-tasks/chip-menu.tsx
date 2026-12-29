import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "./cn";

export interface ChipOption {
  value: string;
  label: string;
  mark?: React.ReactNode;
}

/** A composer chip that opens a radio menu. */
export function ChipMenu({
  label,
  value,
  options,
  mark,
  portalHost,
  onChange,
}: {
  label: string;
  value: string;
  options: ChipOption[];
  mark?: React.ReactNode;
  portalHost: HTMLElement | null;
  onChange: (value: string) => void;
}) {
  const current = options.find(option => option.value === value);
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <button
          type="button"
          aria-label={label}
          className={cn(
            "group flex h-8 max-w-full cursor-pointer items-center gap-1.5 rounded-[14px] border border-border",
            "bg-surface ps-2 pe-1.5 text-[13px] leading-5 text-secondary outline-none transition-colors",
            "hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-accent/50",
            "data-[state=open]:border-accent/50 data-[state=open]:bg-[color-mix(in_oklab,var(--accent)_8%,var(--surface))] data-[state=open]:text-accent",
          )}
        >
          {mark}
          <span className="min-w-0 truncate">
            <bdi dir="ltr">{current?.label ?? value}</bdi>
          </span>
          <ChevronDown
            size={14}
            aria-hidden="true"
            className="shrink-0 text-muted transition-transform group-data-[state=open]:rotate-180"
          />
        </button>
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal container={portalHost ?? undefined}>
        <DropdownMenu.Content
          align="start"
          sideOffset={6}
          className="z-50 min-w-[196px] rounded-[20px] border border-border bg-surface p-[5px] shadow-floating outline-none"
        >
          <div className="px-2.5 pt-1.5 pb-1 text-xs leading-4 text-muted">{label}</div>
          <DropdownMenu.RadioGroup value={value} onValueChange={onChange}>
            {options.map(option => {
              const selected = option.value === value;
              return (
                <DropdownMenu.RadioItem
                  key={option.value}
                  value={option.value}
                  className={cn(
                    "flex h-9 cursor-pointer items-center gap-2 rounded-[15px] px-2.5 text-[13px] leading-5 outline-none select-none",
                    selected
                      ? "bg-[color-mix(in_oklab,var(--accent)_8%,var(--surface))] text-accent"
                      : "text-foreground data-[highlighted]:bg-surface-muted",
                  )}
                >
                  {option.mark}
                  <span className="min-w-0 flex-1 truncate">
                    <bdi dir="ltr">{option.label}</bdi>
                  </span>
                  {selected && <Check size={14} aria-hidden="true" className="shrink-0" />}
                </DropdownMenu.RadioItem>
              );
            })}
          </DropdownMenu.RadioGroup>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}

