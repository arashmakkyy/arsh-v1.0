"use client";

import { useState } from "react";
import { ArrowUpDown, Moon } from "lucide-react";
import { cn } from "../cn";
import { supportLabels } from "../labels";
import { useSupportLayout } from "../layout";
import { useSupport } from "../provider";
import { getCurrentAgent } from "../selectors";
import { Avatar } from "../ui/avatar";
import { MenuItem, MenuPopover } from "../ui/popover";

/** Account row with a menu for availability; collapses to an avatar rail button. */
export function AccountMenu() {
  const { state, actions } = useSupport();
  const layout = useSupportLayout();
  const [open, setOpen] = useState(false);
  const agent = getCurrentAgent(state.agents, state.currentAgentId);
  const collapsed = !layout.compact && state.sidebarCollapsed;
  const status = state.away ? supportLabels.sidebar.away : supportLabels.sidebar.available;

  if (collapsed) {
    return (
      <div className="mt-2 flex flex-none justify-center">
        <button
          type="button"
          onClick={actions.toggleSidebar}
          aria-label={supportLabels.sidebar.expand}
          className="grid h-10 w-11 cursor-pointer place-items-center rounded-[10px] outline-none transition-colors duration-150 hover:bg-foreground/5 focus-visible:ring-2 focus-visible:ring-focus"
        >
          <Avatar name={agent.name} src={agent.avatarUrl} size={28} />
        </button>
      </div>
    );
  }

  return (
    <MenuPopover
      open={open}
      onOpenChange={setOpen}
      label={supportLabels.sidebar.accountMenu}
      align="start"
      side="top"
      sideOffset={6}
      contentClassName="w-72"
      trigger={
        <button
          type="button"
          className="mt-2 flex h-12 w-full min-w-0 flex-none cursor-pointer items-center gap-2.5 rounded-[10px] pe-2.5 ps-1.5 text-start outline-none transition-colors duration-150 hover:bg-foreground/5 focus-visible:ring-2 focus-visible:ring-focus"
        >
          <Avatar name={agent.name} src={agent.avatarUrl} size={28} />
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="truncate text-sm font-medium leading-[18px] text-foreground">{agent.name}</span>
            <span className="truncate text-xs leading-4 text-muted">{status}</span>
          </span>
          <ArrowUpDown size={14} strokeWidth={1.8} aria-hidden="true" className="flex-none text-muted" />
        </button>
      }
    >
      <div className="mb-1 flex items-center gap-2.5 border-b border-border-subtle px-2 pb-2.5 pt-1.5">
        <Avatar name={agent.name} src={agent.avatarUrl} size={28} />
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="truncate text-sm font-medium leading-[18px] text-foreground">{agent.name}</span>
          <span className="truncate text-xs leading-4 text-muted">{status}</span>
        </span>
      </div>
      <MenuItem
        role="menuitemcheckbox"
        selected={state.away}
        icon={<Moon size={16} strokeWidth={1.6} aria-hidden="true" />}
        label={supportLabels.sidebar.appearAway}
        onClick={() => actions.setAway(!state.away)}
        trailing={
          <span
            aria-hidden="true"
            className={cn(
              "inline-flex h-4 w-7 flex-none items-center rounded-[8px] p-0.5 transition-colors duration-150",
              state.away ? "bg-control-on" : "bg-control-track",
            )}
          >
            <span
              className={cn(
                "block size-3 rounded-[6px] bg-control-thumb shadow-[0_1px_2px_rgba(0,0,0,0.14)] transition-transform duration-150",
                state.away && "translate-x-3 rtl:-translate-x-3",
              )}
            />
          </span>
        }
      />
    </MenuPopover>
  );
}
