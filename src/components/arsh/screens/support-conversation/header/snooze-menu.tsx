"use client";

import { Calendar, Clock, MessageCircle, Timer } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { cn } from "../cn";
import { supportLabels } from "../labels";
import { useSupportLayout } from "../layout";
import { useSupport } from "../provider";
import type { SupportConversationRecord } from "../types";
import { Button } from "../ui/button";
import { MenuItem, MenuPopover } from "../ui/popover";

const L = supportLabels;

interface SnoozeOption {
  id: string;
  label: string;
  until: string;
  icon: LucideIcon;
}

const OPTIONS: SnoozeOption[] = [
  { id: "hour", label: L.menus.snooze.hour, until: L.menus.snooze.hour, icon: Timer },
  { id: "tomorrow", label: L.menus.snooze.tomorrow, until: L.menus.snooze.tomorrow, icon: Clock },
  { id: "monday", label: L.menus.snooze.monday, until: L.menus.snooze.monday, icon: Calendar },
  { id: "reply", label: L.menus.snooze.reply, until: L.menus.snooze.replyUntil, icon: MessageCircle },
];

/** Snooze capsule; only open conversations can be snoozed. */
export function SnoozeMenu({ active }: { active: SupportConversationRecord }) {
  const { state, actions } = useSupport();
  const { compact } = useSupportLayout();
  const disabled = active.status !== "open";
  const triggerLabel = compact ? L.header.snooze : undefined;

  return (
    <MenuPopover
      open={state.snoozeOpen}
      onOpenChange={(open) => actions.setMenu("snooze", open)}
      label={L.menus.snoozeMenu}
      align="end"
      side="bottom"
      sideOffset={6}
      contentClassName="w-[228px]"
      trigger={
        <Button
          variant="secondary"
          size="sm"
          disabled={disabled}
          aria-label={triggerLabel}
          className={cn(
            "gap-1.5 rounded-full px-3",
            compact && "h-11 w-11 min-w-11 rounded-control px-0",
            state.snoozeOpen && "bg-foreground/5 text-foreground",
          )}
        >
          <Clock size={14} strokeWidth={1.7} aria-hidden="true" className="flex-none text-muted" />
          {compact ? null : <span>{L.header.snooze}</span>}
        </Button>
      }
    >
      {OPTIONS.map((option) => {
        const Icon = option.icon;
        return (
          <MenuItem
            key={option.id}
            icon={<Icon size={16} strokeWidth={1.7} aria-hidden="true" />}
            label={option.label}
            onClick={() => actions.snoozeUntil(option.label, option.until)}
          />
        );
      })}
    </MenuPopover>
  );
}
