"use client";

import { PanelLeftClose, PanelLeftOpen, X } from "lucide-react";
import { cn } from "../cn";
import { WorkspaceMark } from "../icons";
import { supportLabels } from "../labels";
import { useSupportLayout } from "../layout";
import { useSupport } from "../provider";
import { AccountMenu } from "./account-menu";
import { SidebarNav } from "./sidebar-nav";
import { WorkspaceMenu } from "./workspace-menu";

function SidebarTop({ collapsed, compact }: { collapsed: boolean; compact: boolean }) {
  const { state, actions } = useSupport();

  if (compact) {
    return (
      <div className="relative mb-2 flex h-12 flex-none items-center">
        <div className="me-12 flex min-w-0 flex-1">
          <WorkspaceMenu />
        </div>
        <button
          type="button"
          onClick={() => actions.setDrawer(false)}
          aria-label={supportLabels.sidebar.closeNav}
          className="absolute end-0 top-0 grid h-11 w-11 cursor-pointer place-items-center rounded-[10px] text-secondary outline-none transition-colors duration-150 hover:bg-foreground/5 hover:text-foreground focus-visible:ring-2 focus-visible:ring-focus"
        >
          <X size={18} strokeWidth={1.7} aria-hidden="true" />
        </button>
      </div>
    );
  }

  if (collapsed) {
    return (
      <div className="mb-2 flex h-12 flex-none items-center justify-center">
        <button
          type="button"
          onClick={actions.toggleSidebar}
          aria-label={supportLabels.sidebar.expand}
          className="group/rail relative grid h-10 w-11 cursor-pointer place-items-center rounded-[14px] outline-none transition-colors duration-150 hover:bg-foreground/5 focus-visible:ring-2 focus-visible:ring-focus"
        >
          <span className="grid size-7 place-items-center rounded-lg bg-foreground text-surface transition-opacity duration-150 group-hover/rail:opacity-0">
            <WorkspaceMark size={20} />
          </span>
          <PanelLeftOpen
            size={18}
            strokeWidth={1.7}
            aria-hidden="true"
            className="absolute text-secondary opacity-0 transition-opacity duration-150 group-hover/rail:opacity-100 rtl:-scale-x-100"
          />
        </button>
      </div>
    );
  }

  return (
    <div className="relative mb-2 flex h-12 flex-none items-center">
      <div className="flex min-w-0 flex-1 pe-10">
        <WorkspaceMenu />
      </div>
      <button
        type="button"
        onClick={actions.toggleSidebar}
        aria-label={supportLabels.sidebar.collapse}
        className="absolute end-0.5 top-2 grid h-8 w-8 cursor-pointer place-items-center rounded-lg text-muted outline-none transition-colors duration-150 hover:bg-foreground/5 hover:text-foreground focus-visible:ring-2 focus-visible:ring-focus"
      >
        <PanelLeftClose size={18} strokeWidth={1.7} aria-hidden="true" className="rtl:-scale-x-100" />
      </button>
    </div>
  );
}

/** Inbox navigation: a fixed rail on desktop and a slide-in drawer on compact widths. */
export function Sidebar() {
  const { state } = useSupport();
  const layout = useSupportLayout();
  const compact = layout.compact;
  const collapsed = !compact && state.sidebarCollapsed;
  const open = !compact || state.drawerOpen;

  return (
    <aside
      aria-label={supportLabels.sidebar.ariaLabel(state.workspace)}
      aria-hidden={compact && !open ? true : undefined}
      style={
        compact
          ? {
              width: "min(288px, calc(100% - 40px))",
              insetInlineStart: open ? 0 : "calc(min(288px, calc(100% - 40px)) * -1)",
            }
          : { width: state.sidebarCollapsed ? 60 : 248 }
      }
      className={cn(
        "flex h-full flex-col overflow-hidden font-sans",
        compact
          ? [
              "absolute inset-y-0 z-[8] border-e border-border bg-background shadow-floating transition-[inset-inline-start,visibility] duration-200 ease-[var(--ease-standard)] dark:bg-surface",
              open ? "visible" : "invisible",
            ]
          : "relative flex-none transition-[width] duration-200 ease-[var(--ease-standard)]",
      )}
    >
      <div className="flex h-full min-h-0 w-full flex-col p-2">
        <SidebarTop collapsed={collapsed} compact={compact} />
        <div className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <SidebarNav collapsed={collapsed} compact={compact} />
        </div>
        <AccountMenu />
      </div>
    </aside>
  );
}
