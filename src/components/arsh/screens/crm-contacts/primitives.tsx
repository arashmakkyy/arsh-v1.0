import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import type { ReactNode } from "react";
import { cn } from "./cn";
import { DealsIcon, StarIcon, StatusIcon, XIcon } from "./glyphs";
import type { CrmStatus } from "./types";

/** Layered-gradient avatar orb: glossy pool/crescent/rim anatomy, identical light/dark. */
export function Orb({ hue = 262, size = 22, avatar, name, vivid }: { hue?: number; size?: number; avatar?: string; name: string; vivid?: boolean }) {
  if (avatar) {
    return (
      <span className="block shrink-0 overflow-hidden rounded-full border border-border" style={{ width: size, height: size }}>
        <img src={avatar} alt="" width={size} height={size} className="size-full object-cover" />
      </span>
    );
  }
  const h2 = (hue + 70) % 360;
  const h3 = (hue + 300) % 360;
  return (
    <span
      role="img"
      aria-label={name}
      className="relative block shrink-0 overflow-hidden rounded-full"
      style={{
        width: size,
        height: size,
        background: [
          `radial-gradient(circle closest-side at 32% 22%, oklch(0.98 0.02 ${hue} / 0.95), transparent 55%)`,
          `radial-gradient(circle closest-side at 78% 88%, oklch(${vivid ? "0.5 0.2" : "0.7 0.15"} ${h2} / 0.9), transparent 68%)`,
          `radial-gradient(circle closest-side at 15% 90%, oklch(${vivid ? "0.62 0.16" : "0.78 0.11"} ${h3} / 0.8), transparent 70%)`,
          vivid
            ? `linear-gradient(150deg, oklch(0.93 0.05 ${hue}), oklch(0.78 0.12 ${hue}) 48%, oklch(0.55 0.18 ${h2}))`
            : `linear-gradient(150deg, oklch(0.92 0.055 ${hue}), oklch(0.8 0.105 ${hue}) 55%, oklch(0.62 0.15 ${h2}))`,
        ].join(","),
        boxShadow: `inset 0 0 0 1px oklch(0.5 0.07 ${hue} / 0.28), inset 0 -4px 6px oklch(0.45 0.15 ${h2} / 0.5), inset 0 2px 3px oklch(1 0 0 / 0.8)`,
      }}
    />
  );
}

const STATUS_STYLE: Record<CrmStatus, string> = {
  Customer: "bg-[color-mix(in_oklab,var(--tone-green)_13%,transparent)] text-[color-mix(in_oklab,var(--tone-green)_88%,var(--foreground))]",
  Lead: "bg-[color-mix(in_oklab,var(--tone-sky)_13%,transparent)] text-[color-mix(in_oklab,var(--tone-sky)_88%,var(--foreground))]",
  Partner: "bg-[color-mix(in_oklab,var(--tone-violet)_13%,transparent)] text-[color-mix(in_oklab,var(--tone-violet)_88%,var(--foreground))]",
  "At risk": "bg-[color-mix(in_oklab,var(--tone-rose)_13%,transparent)] text-[color-mix(in_oklab,var(--tone-rose)_88%,var(--foreground))]",
};

export function StatusPill({ status }: { status: CrmStatus }) {
  return (
    <span className={cn("inline-flex h-[22px] items-center gap-1.5 rounded-full px-2 text-[12px] leading-none font-medium tracking-[-0.06px] whitespace-nowrap", STATUS_STYLE[status])}>
      {status === "Customer" ? (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M9 12l2 2 4-4" />
          <path d="M14.4 3a10 10 0 1 0 6.6 6.6" opacity="0.55" />
        </svg>
      ) : status === "Partner" ? (
        <DealsIcon size={14} />
      ) : status === "At risk" ? (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 4 21 20H3Z" />
          <path d="M12 10v4M12 17.2v.3" />
        </svg>
      ) : (
        <StatusIcon size={14} />
      )}
      <bdi dir="ltr">{status}</bdi>
    </span>
  );
}

export function CheckBox({
  checked,
  mixed,
  label,
  onToggle,
}: {
  checked: boolean;
  mixed?: boolean;
  label: string;
  onToggle: () => void;
}) {
  const on = checked || mixed;
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={mixed ? "mixed" : checked}
      aria-label={label}
      onClick={(e) => {
        e.stopPropagation();
        onToggle();
      }}
      className="grid size-5 shrink-0 place-items-center rounded-md outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-outline)]"
    >
      <span
        className={cn(
          "grid size-4 place-items-center rounded-[5px] border transition-colors",
          on ? "border-transparent bg-[color-mix(in_oklab,var(--foreground)_88%,var(--background))] text-background" : "border-border-strong bg-surface text-transparent",
        )}
      >
        {mixed ? (
          <span className="h-[2px] w-2 rounded-full bg-current" />
        ) : (
          <svg width="11" height="11" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M4.25 9.25 7.25 12.25 13.75 5.75" />
          </svg>
        )}
      </span>
    </button>
  );
}

export function Switch({ on, label, onToggle }: { on: boolean; label: string; onToggle: () => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={onToggle}
      className={cn(
        "relative h-[15px] w-7 shrink-0 rounded-full transition-colors outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-outline)]",
        on ? "bg-[color-mix(in_oklab,var(--foreground)_88%,var(--background))]" : "bg-[var(--control-track)]",
      )}
    >
      <span
        className={cn(
          "absolute top-[2px] size-[11px] rounded-full bg-[var(--control-thumb)] shadow transition-all",
          on ? "start-[15px]" : "start-[2px]",
        )}
      />
    </button>
  );
}

export const btnOutline =
  "inline-flex h-8 shrink-0 items-center gap-2 rounded-[12px] border border-border bg-surface px-3 text-[13px] whitespace-nowrap text-foreground transition-colors hover:bg-surface-muted outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-outline)] active:scale-[0.97]";
export const btnPrimary =
  "inline-flex h-8 shrink-0 items-center gap-2 rounded-[12px] border border-foreground bg-foreground px-3 text-[13px] whitespace-nowrap text-background transition-colors outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-outline)] active:scale-[0.97]";
export const btnGhost =
  "inline-flex h-8 shrink-0 items-center gap-2 rounded-[12px] px-3 text-[13px] whitespace-nowrap text-secondary transition-colors hover:bg-[color-mix(in_oklab,var(--foreground)_6%,transparent)] outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-outline)] active:scale-[0.97]";
export const menuContent =
  "z-50 min-w-[210px] rounded-[14px] border border-border bg-surface p-1.5 shadow-[var(--shadow-floating,0_12px_32px_oklch(0_0_0/0.14))] outline-none data-[state=open]:animate-in";
export const menuItem =
  "flex cursor-default items-center gap-2.5 rounded-[9px] px-2.5 py-[7px] text-[13px] text-foreground outline-none select-none data-[highlighted]:bg-[color-mix(in_oklab,var(--foreground)_6%,transparent)]";

export function Menu({
  trigger,
  children,
  align = "start",
  label,
  contentClassName,
}: {
  trigger: ReactNode;
  children: ReactNode;
  align?: "start" | "end";
  label: string;
  contentClassName?: string;
}) {
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>{trigger}</DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content className={cn(menuContent, contentClassName)} align={align} sideOffset={6} aria-label={label}>
          {children}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}

export function MenuLabel({ children, className }: { children: ReactNode; className?: string }) {
  return <DropdownMenu.Label className={cn("px-2.5 pt-1.5 pb-1 text-[12px] text-muted", className)}>{children}</DropdownMenu.Label>;
}

export function StarButton({ starred, label, onToggle, size = 14, filled = false }: { starred?: boolean; label: string; onToggle: () => void; size?: number; filled?: boolean }) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={!!starred}
      onClick={(e) => {
        e.stopPropagation();
        onToggle();
      }}
      className={cn(
        "grid shrink-0 place-items-center rounded-md outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-outline)]",
        starred ? "text-[var(--tone-amber)]" : "text-muted hover:text-secondary",
      )}
      style={{ width: size + 6, height: size + 6 }}
    >
      <StarIcon size={size} filled={!!starred && filled} />
    </button>
  );
}

export function ClearButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="grid size-8 shrink-0 place-items-center rounded-md text-secondary outline-none hover:bg-[color-mix(in_oklab,var(--foreground)_6%,transparent)] focus-visible:ring-2 focus-visible:ring-[var(--focus-outline)]"
    >
      <XIcon size={16} />
    </button>
  );
}
