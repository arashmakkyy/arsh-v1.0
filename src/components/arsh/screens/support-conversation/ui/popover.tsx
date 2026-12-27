"use client";

import { useRef, type ButtonHTMLAttributes, type KeyboardEvent, type ReactNode } from "react";
import * as Popover from "@radix-ui/react-popover";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check, Search } from "lucide-react";
import { cn } from "../cn";
import { motionTokens, pickTransition } from "../motion";
import { useSupport } from "../provider";

export const MENU_ROW_CLASS =
  "flex min-h-[34px] w-full min-w-0 cursor-pointer select-none items-center gap-2 rounded-lg px-2.5 text-start text-sm leading-[1.35] text-foreground outline-none transition-colors duration-100 hover:bg-foreground/5 focus-visible:bg-foreground/5";

export const PICKER_ITEM_CLASS =
  "grid w-full cursor-pointer grid-cols-[16px_minmax(0,1fr)] gap-x-2 gap-y-0.5 rounded-lg px-2.5 py-2 text-start outline-none transition-colors duration-100 hover:bg-foreground/5 focus-visible:bg-foreground/5";

export const PICKER_SCROLL_CLASS =
  "max-h-[min(340px,60vh)] overflow-y-auto overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden";

export interface MenuPopoverProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  trigger: ReactNode;
  label: string;
  children: ReactNode;
  id?: string;
  align?: "start" | "center" | "end";
  side?: "top" | "bottom" | "left" | "right";
  sideOffset?: number;
  contentClassName?: string;
  onOpenAutoFocus?: (event: Event) => void;
  onCloseAutoFocus?: (event: Event) => void;
}

function handleMenuKeyDown(event: KeyboardEvent<HTMLDivElement>) {
  if (event.key === "Tab") {
    event.preventDefault();
    return;
  }
  const target = event.target as HTMLElement;
  const inField = target.tagName === "INPUT" || target.tagName === "TEXTAREA";
  if (inField && event.key !== "ArrowDown") return;
  const items = Array.from(
    event.currentTarget.querySelectorAll<HTMLElement>('[role^="menuitem"]:not([disabled])'),
  );
  const count = items.length;
  if (count === 0) return;
  const activeIndex = items.indexOf(document.activeElement as HTMLElement);
  const last = count - 1;
  let next: number | null = null;
  if (event.key === "ArrowDown") next = activeIndex < 0 ? 0 : activeIndex + 1;
  else if (event.key === "ArrowUp") next = activeIndex < 0 ? last : activeIndex - 1;
  else if (event.key === "Home") next = 0;
  else if (event.key === "End") next = last;
  if (next === null) return;
  event.preventDefault();
  items[((next % count) + count) % count]?.focus();
}

/** Portalled popover that renders menu content with shared enter and exit motion. */
export function MenuPopover({
  open,
  onOpenChange,
  trigger,
  label,
  children,
  id,
  align = "end",
  side = "bottom",
  sideOffset = 6,
  contentClassName,
  onOpenAutoFocus,
  onCloseAutoFocus,
}: MenuPopoverProps) {
  const { portalRef } = useSupport();
  const reduced = useReducedMotion();
  const contentRef = useRef<HTMLDivElement>(null);
  const offset = {
    x: side === "left" ? 5 : side === "right" ? -5 : 0,
    y: side === "top" ? 5 : side === "bottom" ? -5 : 0,
  };

  return (
    <Popover.Root open={open} onOpenChange={onOpenChange}>
      <Popover.Trigger asChild>{trigger}</Popover.Trigger>
      <Popover.Portal forceMount container={portalRef.current ?? undefined}>
        <AnimatePresence>
          {open ? (
            <Popover.Content
              key="menu"
              asChild
              forceMount
              id={id}
              role="menu"
              aria-label={label}
              align={align}
              side={side}
              sideOffset={sideOffset}
              collisionPadding={8}
              onOpenAutoFocus={onOpenAutoFocus}
              onCloseAutoFocus={onCloseAutoFocus}
            >
              <motion.div
                ref={contentRef}
                tabIndex={-1}
                data-state="open"
                onKeyDown={handleMenuKeyDown}
                initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.97, x: offset.x, y: offset.y }}
                animate={{ opacity: 1, scale: 1, x: 0, y: 0 }}
                exit={
                  reduced
                    ? { opacity: 0, transition: motionTokens.reduced.fade }
                    : {
                        opacity: 0,
                        scale: 0.98,
                        x: offset.x * 0.5,
                        y: offset.y * 0.5,
                        transition: { duration: motionTokens.duration.fast, ease: motionTokens.ease.standard },
                      }
                }
                transition={pickTransition(reduced, motionTokens.spring.responsive, motionTokens.reduced.fade)}
                className={cn(
                  "pointer-events-auto z-50 min-w-[12rem] origin-[var(--radix-popover-content-transform-origin)] rounded-control border border-border bg-surface-raised p-1 font-sans text-sm leading-[1.4] tracking-[-0.01em] text-foreground shadow-floating outline-none",
                  contentClassName,
                )}
              >
                {children}
              </motion.div>
            </Popover.Content>
          ) : null}
        </AnimatePresence>
      </Popover.Portal>
    </Popover.Root>
  );
}

export interface MenuItemProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "role"> {
  role?: "menuitem" | "menuitemradio" | "menuitemcheckbox";
  icon?: ReactNode;
  label: ReactNode;
  selected?: boolean;
  trailing?: ReactNode;
}

/** Single-row menu action, optionally checkable as a radio or checkbox item. */
export function MenuItem({
  role = "menuitem",
  icon,
  label,
  selected = false,
  trailing,
  className,
  type = "button",
  ...rest
}: MenuItemProps) {
  const checkable = role === "menuitemradio" || role === "menuitemcheckbox";
  return (
    <button
      type={type}
      role={role}
      aria-checked={checkable ? selected : undefined}
      className={cn(MENU_ROW_CLASS, className)}
      {...rest}
    >
      {icon ? <span className="inline-flex flex-none items-center justify-center text-secondary">{icon}</span> : null}
      <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">{label}</span>
      {trailing}
      {checkable && selected ? (
        <Check size={14} strokeWidth={2} aria-hidden="true" className="flex-none text-accent" />
      ) : null}
    </button>
  );
}

/** Sticky search field used at the top of saved-reply and article pickers. */
export function MenuSearchField({
  value,
  onChange,
  placeholder,
  autoFocus = false,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  autoFocus?: boolean;
}) {
  return (
    <div className="sticky -top-1 z-[1] -mx-1 mb-1 bg-surface-raised px-2 py-2">
      <div className="relative">
        <Search
          size={14}
          strokeWidth={1.8}
          aria-hidden="true"
          className="pointer-events-none absolute start-2.5 top-1/2 -translate-y-1/2 text-muted"
        />
        <input
          type="text"
          value={value}
          autoFocus={autoFocus}
          spellCheck={false}
          autoComplete="off"
          aria-label={placeholder}
          placeholder={placeholder}
          onChange={(event) => onChange(event.target.value)}
          className="h-9 w-full rounded-[10px] border border-border bg-background ps-8 pe-3 text-sm leading-none text-foreground outline-none transition-colors duration-150 placeholder:text-muted focus:border-accent"
        />
      </div>
    </div>
  );
}
