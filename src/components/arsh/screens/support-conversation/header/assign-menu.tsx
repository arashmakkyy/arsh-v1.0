"use client";

import { ChevronDown, CircleDashed } from "lucide-react";
import { cn } from "../cn";
import { firstNameOf } from "../format";
import { supportLabels } from "../labels";
import { useSupportLayout } from "../layout";
import { useSupport } from "../provider";
import { findAgent } from "../selectors";
import type { SupportConversationRecord } from "../types";
import { Avatar } from "../ui/avatar";
import { Button } from "../ui/button";
import { MenuItem, MenuPopover } from "../ui/popover";

const L = supportLabels;

/** Assignee capsule; opens a radio menu of teammates plus Unassigned. */
export function AssignMenu({ active }: { active: SupportConversationRecord }) {
  const { state, actions } = useSupport();
  const { compact } = useSupportLayout();
  const agent = findAgent(state.agents, active.assignee);
  const assigned = active.assignee !== null;
  const isSelf = assigned && active.assignee === state.currentAgentId;
  const label = !assigned ? L.header.unassigned : isSelf ? L.header.you : (agent?.name ?? L.header.unassigned);
  const short = assigned && !isSelf ? firstNameOf(label) : label;
  const rowIcon = (name: string, src?: string) => (
    <Avatar name={name} src={src} size={20} />
  );

  return (
    <MenuPopover
      open={state.assignOpen}
      onOpenChange={(open) => actions.setMenu("assign", open)}
      label={L.menus.assignMenu}
      align="end"
      side="bottom"
      sideOffset={6}
      contentClassName="w-[228px]"
      trigger={
        <Button
          variant="secondary"
          size="sm"
          aria-label={L.header.assigneeAria(label)}
          className={cn(
            "gap-1.5 rounded-full ps-1.5 pe-2.5",
            compact && "h-11 w-11 min-w-11 rounded-control px-0",
            state.assignOpen && "bg-foreground/5 text-foreground",
          )}
        >
          {agent ? (
            <Avatar name={agent.name} src={agent.avatarUrl} size={18} />
          ) : (
            <span className="grid size-[18px] flex-none place-items-center text-muted">
              <CircleDashed size={15} strokeWidth={1.8} aria-hidden="true" />
            </span>
          )}
          {compact ? null : (
            <>
              <span className="max-w-[112px] truncate">{short}</span>
              <ChevronDown size={14} strokeWidth={1.8} aria-hidden="true" className="flex-none text-muted" />
            </>
          )}
        </Button>
      }
    >
      {state.agents.map((item) => {
        const self = item.id === state.currentAgentId;
        return (
          <MenuItem
            key={item.id}
            role="menuitemradio"
            selected={active.assignee === item.id}
            icon={rowIcon(item.name, item.avatarUrl)}
            label={`${item.name}${self ? L.menus.youSuffix : ""}`}
            onClick={() => actions.assignAgent(item.id)}
          />
        );
      })}
      <div role="separator" className="my-1 h-px bg-border-subtle" />
      <MenuItem
        role="menuitemradio"
        selected={active.assignee === null}
        icon={<CircleDashed size={16} strokeWidth={1.7} aria-hidden="true" />}
        label={L.menus.unassigned}
        onClick={() => actions.assignAgent(null)}
      />
    </MenuPopover>
  );
}
