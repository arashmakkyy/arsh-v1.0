"use client";

import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { Check, ChevronDown, Eye, Globe, MessageSquare, PencilLine, Trash2 } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { createContext, useContext, useEffect, useRef, useState } from "react"; import type { ReactNode } from "react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";
import { ROLE_ORDER } from "./types";
import type { ShareAccessLabels, ShareGeneralAccess, ShareRole } from "./types";
/** Portal target inside the panel so menus inherit accent/theme tokens. */
export const PortalContext = createContext<HTMLElement | null>(null);

export function RestrictedIcon({ size = 18 }: { size?: number }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"
      style={{ width: size, height: size }} aria-hidden="true">
      <circle cx="12" cy="12" r="9" /><circle cx="12" cy="10.5" r="1.6" fill="currentColor" stroke="none" />
      <path d="M12 12v3.5" />
    </svg>
  );
}

export const ACCENT_BG =
  "light-dark(var(--accent), oklch(from var(--accent) max(l, min(calc(l + 0.08), 0.63)) c h))";
export const primaryClass =
  "flex h-8 shrink-0 items-center justify-center gap-2 rounded-[13px] border px-3 text-[13px] leading-[18.85px] "
  + "font-medium outline-none transition-opacity focus-visible:shadow-[var(--focus-ring)] disabled:cursor-default";

export const DANGER_TEXT = "oklch(from var(--danger) 0.54 0.21 25)";

const ROLE_ICONS: Record<ShareRole, typeof Eye> = {
  viewer: Eye,
  commenter: MessageSquare,
  editor: PencilLine,
};

export function initials(name?: string, email?: string): string {
  const source = (name ?? email ?? "?").trim();
  const parts = source.split(/[\s@._-]+/).filter(Boolean);
  return ((parts[0]?.[0] ?? "?") + (parts[1]?.[0] ?? "")).toUpperCase();
}

export function Avatar({ name, email, src, size }: {
  name?: string; email?: string; src?: string; size: number;
}) {
  return (
    <span
      aria-hidden="true"
      className="flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-surface-muted font-medium text-secondary"
      style={{ width: size, height: size, fontSize: size * 0.36 }}
    >
      {src
        ? <img src={src} alt="" className="size-full object-cover" draggable={false} />
        : initials(name, email)}
    </span>
  );
}

/** Label that crossfades vertically while its width springs to the new text. */
export function MorphLabel({ text, className = "h-5" }: { text: string; className?: string }) {
  const reduce = useReducedMotion();
  const measureRef = useRef<HTMLSpanElement>(null);
  const [width, setWidth] = useState<number | undefined>(undefined);
  useEffect(() => {
    if (measureRef.current) setWidth(measureRef.current.offsetWidth + 2);
  }, [text]);
  return (
    <span className={`relative inline-block align-top overflow-hidden whitespace-nowrap ${className}`}>
      <span ref={measureRef} aria-hidden="true" className="invisible absolute whitespace-nowrap">
        {text}
      </span>
      <motion.span
        dir="ltr"
        className="relative block"
        animate={{ width: width ?? "auto" }}
        transition={pickTransition(reduce, motionTokens.spring.smooth, motionTokens.reduced.instant)}
      >
        <AnimatePresence initial={false} mode="popLayout">
          <motion.span
            key={text}
            className="block whitespace-nowrap"
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: -8 }}
            transition={pickTransition(reduce, motionTokens.spring.snappy)}
          >
            <bdi dir="ltr">{text}</bdi>
          </motion.span>
        </AnimatePresence>
      </motion.span>
    </span>
  );
}

const triggerClass =
  "flex h-8 shrink-0 items-center gap-1 rounded-full ps-2.5 pe-2 text-[13px] leading-[18.85px] text-secondary "
  + "outline-none transition-colors hover:bg-surface-muted hover:text-foreground data-[state=open]:bg-surface-muted "
  + "data-[state=open]:text-foreground focus-visible:shadow-[var(--focus-ring)] [&_svg]:transition-transform "
  + "[&[data-state=open]_svg]:rotate-180";

const menuClass =
  "z-50 rounded-[20px] border border-border bg-surface p-1.5 text-[13px] text-foreground shadow-[var(--shadow-floating)] outline-none";

const itemClass =
  "flex cursor-default items-center gap-3 rounded-[14px] px-2.5 py-1.5 outline-none select-none " +
  "data-[highlighted]:bg-surface-muted data-[state=checked]:bg-[color-mix(in_oklab,var(--accent)_10%,var(--surface))] " +
  "data-[highlighted]:data-[state=checked]:bg-[color-mix(in_oklab,var(--accent)_10%,var(--surface))]";

function MenuRow({ icon, label, description, checked }: {
  icon: ReactNode; label: string; description: string; checked: boolean;
}) {
  return (
    <>
      <span className="flex size-4 shrink-0 items-center justify-center text-secondary">{icon}</span>
      <span className="min-w-0 flex-1">
        <span className="block truncate leading-[18.85px]"><bdi dir="ltr">{label}</bdi></span>
        <span className="block truncate text-xs leading-[17.4px] text-muted">
          <bdi dir="ltr">{description}</bdi>
        </span>
      </span>
      {checked && (
        <Check className="size-4 shrink-0" style={{ color: ACCENT_BG }} strokeWidth={1.5} aria-hidden />
      )}
    </>
  );
}

export function RoleMenu({ value, labels, ariaLabel, prefix, align = "end", onChange, onRemove }: {
  value: ShareRole;
  labels: ShareAccessLabels;
  ariaLabel: string;
  prefix?: string;
  align?: "start" | "end";
  onChange: (role: ShareRole) => void;
  onRemove?: () => void;
}) {
  const reduce = useReducedMotion();
  const portal = useContext(PortalContext);
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <button type="button" aria-label={ariaLabel} className={triggerClass}>
          {prefix && <span className="text-muted"><bdi dir="ltr">{prefix}</bdi></span>}
          <MorphLabel text={labels.roles[value].label} />
          <ChevronDown className="size-4 text-muted" strokeWidth={1.5} aria-hidden />
        </button>
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal container={portal ?? undefined}>
        <DropdownMenu.Content
          align={align}
          sideOffset={6}
          collisionPadding={12}
          className={menuClass + " w-[250px]"}
          asChild
        >
          <motion.div
            initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.97, y: -4 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={pickTransition(reduce, motionTokens.spring.snappy)}
            style={{ transformOrigin: "top center" }}
          >
            <DropdownMenu.RadioGroup value={value} onValueChange={(v) => onChange(v as ShareRole)}>
              {ROLE_ORDER.map((role) => {
                const Icon = ROLE_ICONS[role];
                return (
                  <DropdownMenu.RadioItem key={role} value={role} className={itemClass}>
                    <MenuRow
                      icon={<Icon className="size-4" strokeWidth={1.5} aria-hidden />}
                      label={labels.roles[role].label}
                      description={labels.roles[role].description}
                      checked={role === value}
                    />
                  </DropdownMenu.RadioItem>
                );
              })}
            </DropdownMenu.RadioGroup>
            {onRemove && (
              <>
                <DropdownMenu.Separator className="mx-2.5 my-1.5 h-px bg-border-subtle" />
                <DropdownMenu.Item
                  className={itemClass}
                  style={{ color: DANGER_TEXT }}
                  onSelect={onRemove}
                >
                  <span className="flex size-4 shrink-0 items-center justify-center">
                    <Trash2 className="size-4" strokeWidth={1.5} aria-hidden />
                  </span>
                  <span className="leading-[18.85px]"><bdi dir="ltr">{labels.removeAccess}</bdi></span>
                </DropdownMenu.Item>
              </>
            )}
          </motion.div>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}

export function AccessMenu({ value, labels, onChange }: {
  value: ShareGeneralAccess;
  labels: ShareAccessLabels;
  onChange: (access: ShareGeneralAccess) => void;
}) {
  const reduce = useReducedMotion();
  const portal = useContext(PortalContext);
  const options: Array<{ value: ShareGeneralAccess; label: string; description: string }> = [
    { value: "restricted", label: labels.restricted, description: labels.restrictedDescription },
    { value: "link", label: labels.anyoneWithLink, description: labels.anyoneMenuDescription },
  ];
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <button
          type="button"
          aria-label={`${labels.generalAccess}: ${value === "link" ? labels.anyoneWithLink : labels.restricted}`}
          className={triggerClass + " -ms-2.5 font-medium text-foreground"}
        >
          <MorphLabel text={value === "link" ? labels.anyoneWithLink : labels.restricted} />
          <ChevronDown className="size-4 text-muted" strokeWidth={1.5} aria-hidden />
        </button>
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal container={portal ?? undefined}>
        <DropdownMenu.Content align="start" sideOffset={6} collisionPadding={12} className={menuClass + " w-[280px]"} asChild>
          <motion.div
            initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.97, y: -4 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={pickTransition(reduce, motionTokens.spring.snappy)}
            style={{ transformOrigin: "top center" }}
          >
            <DropdownMenu.RadioGroup value={value} onValueChange={(v) => onChange(v as ShareGeneralAccess)}>
              {options.map((option) => (
                <DropdownMenu.RadioItem key={option.value} value={option.value} className={itemClass}>
                  <MenuRow
                    icon={option.value === "link"
                      ? <Globe className="size-4" strokeWidth={1.5} aria-hidden />
                      : <RestrictedIcon size={16} />}
                    label={option.label}
                    description={option.description}
                    checked={option.value === value}
                  />
                </DropdownMenu.RadioItem>
              ))}
            </DropdownMenu.RadioGroup>
          </motion.div>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
