"use client";

import { useState } from "react";
import { ChevronDown, Keyboard } from "lucide-react";
import { WorkspaceMark } from "../icons";
import { Kbd } from "../ui/kbd";
import { supportLabels } from "../labels";
import { useSupport } from "../provider";
import { MenuItem, MenuPopover } from "../ui/popover";

/** Workspace switcher row; its menu holds the keyboard-shortcuts entry point. */
export function WorkspaceMenu() {
  const { state, actions } = useSupport();
  const [open, setOpen] = useState(false);

  return (
    <MenuPopover
      open={open}
      onOpenChange={setOpen}
      label={supportLabels.sidebar.workspaceMenu}
      align="start"
      side="bottom"
      sideOffset={8}
      contentClassName="w-64"
      trigger={
        <button
          type="button"
          className="flex h-10 w-full min-w-0 cursor-pointer items-center gap-2.5 rounded-[14px] ps-1.5 pe-2.5 text-start outline-none transition-colors duration-150 hover:bg-foreground/5 focus-visible:ring-2 focus-visible:ring-focus"
        >
          <span className="grid size-7 flex-none place-items-center rounded-lg bg-foreground text-surface">
            <WorkspaceMark size={20} />
          </span>
          <span className="min-w-0 flex-1 truncate text-sm font-medium leading-[18px] text-foreground">
            {state.workspace}
          </span>
          <ChevronDown size={14} strokeWidth={1.8} aria-hidden="true" className="flex-none text-muted" />
        </button>
      }
    >
      <MenuItem
        icon={<Keyboard size={16} strokeWidth={1.6} aria-hidden="true" />}
        label={supportLabels.sidebar.keyShortcuts}
        trailing={<Kbd>?</Kbd>}
        onClick={() => {
          setOpen(false);
          actions.setShortcutsOpen(true);
        }}
      />
    </MenuPopover>
  );
}
