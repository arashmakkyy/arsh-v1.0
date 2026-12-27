"use client";

import { useState } from "react";
import { AtSign, Calendar, Check, ChevronRight, CircleDashed, Clock, CreditCard, Inbox, MessageCircle, MessageCircleQuestion } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cn } from "../cn";
import { supportLabels } from "../labels";
import { motionTokens, pickTransition } from "../motion";
import { useSupport } from "../provider";
import { getTeamQueues, getViewCount, teamView, type StandardViewId, type SupportTeamIcon } from "../selectors";
import { WaitingList } from "./waiting-list";

interface NavItem {
  id: StandardViewId;
  label: string;
  icon: LucideIcon;
}

const NAV_ITEMS: NavItem[] = [
  { id: "inbox", label: supportLabels.nav.inbox, icon: Inbox },
  { id: "mentions", label: supportLabels.nav.mentions, icon: AtSign },
  { id: "unassigned", label: supportLabels.nav.unassigned, icon: CircleDashed },
  { id: "open", label: supportLabels.nav.open, icon: MessageCircleQuestion },
  { id: "snoozed", label: supportLabels.nav.snoozed, icon: Clock },
  { id: "closed", label: supportLabels.nav.closed, icon: Check },
];

const TEAM_ICONS: Record<SupportTeamIcon, LucideIcon> = {
  calendar: Calendar,
  card: CreditCard,
  message: MessageCircle,
};

function rowClass(active: boolean, collapsed: boolean, compact: boolean): string {
  return cn(
    "group flex w-full min-w-0 cursor-pointer items-center gap-2.5 rounded-[10px] text-start text-sm leading-[18px] outline-none transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-focus",
    compact ? "h-11" : "h-8",
    collapsed ? "justify-center px-0" : "ps-3 pe-2.5",
    active
      ? "bg-accent/10 font-medium text-accent"
      : "text-secondary hover:bg-foreground/5 hover:text-foreground",
  );
}

function iconClass(active: boolean): string {
  return cn("size-4 flex-none", active ? "text-accent" : "text-muted group-hover:text-secondary");
}

function countClass(active: boolean): string {
  return cn(
    "min-w-5 flex-none text-center text-xs leading-[18px] tabular-nums",
    active ? "text-accent" : "text-muted",
  );
}

interface SectionToggleProps {
  id: string;
  label: string;
  icon: LucideIcon;
  open: boolean;
  collapsed: boolean;
  compact: boolean;
  onToggle: () => void;
}

function SectionToggle({ id, label, icon: Icon, open, collapsed, compact, onToggle }: SectionToggleProps) {
  return (
    <button
      type="button"
      aria-expanded={collapsed ? undefined : open}
      aria-controls={collapsed ? undefined : id}
      aria-label={collapsed ? label : undefined}
      onClick={onToggle}
      className={cn(
        "flex w-full cursor-pointer items-center gap-2.5 rounded-[10px] text-start text-xs font-medium leading-[18px] text-muted outline-none transition-colors duration-150 hover:bg-foreground/5 hover:text-foreground focus-visible:ring-2 focus-visible:ring-focus",
        compact ? "h-11" : "h-8",
        collapsed ? "justify-center px-0" : "ps-3 pe-2.5",
      )}
    >
      <Icon size={14} strokeWidth={1.7} aria-hidden="true" className="flex-none" />
      {collapsed ? null : (
        <>
          <span className="min-w-0 flex-1 truncate">{label}</span>
          <ChevronRight size={14} strokeWidth={1.7} aria-hidden="true" className={cn("flex-none transition-transform duration-150", open && "rotate-90")} />
        </>
      )}
    </button>
  );
}

/** Sidebar views, collapsible team queues and the waiting-on-you queue. */
export function SidebarNav({ collapsed, compact }: { collapsed: boolean; compact: boolean }) {
  const { state, actions } = useSupport();
  const reduced = useReducedMotion();
  const [teamsOpen, setTeamsOpen] = useState(false);
  const [waitingOpen, setWaitingOpen] = useState(true);
  const teams = getTeamQueues(state.conversations);

  const closeDrawer = () => {
    if (compact) actions.setDrawer(false);
  };
  const toggleSection = (section: "teams" | "waiting") => {
    if (collapsed) {
      actions.toggleSidebar();
      if (section === "teams") setTeamsOpen(true);
      else setWaitingOpen(true);
      return;
    }
    if (section === "teams") setTeamsOpen((open) => !open);
    else setWaitingOpen((open) => !open);
  };

  const disclosure = pickTransition(reduced, motionTokens.spring.smooth, motionTokens.reduced.instant);

  return (
    <div className="flex flex-col">
      <nav aria-label={supportLabels.sections.primaryNavAria}>
        <ul className="flex flex-col">
          {NAV_ITEMS.map((item) => {
            const active = state.view === item.id;
            const Icon = item.icon;
            return (
              <li key={item.id}>
                <button
                  type="button"
                  title={collapsed ? item.label : undefined}
                  aria-label={collapsed ? item.label : undefined}
                  aria-current={active ? "page" : undefined}
                  onClick={() => {
                    actions.setView(item.id);
                    closeDrawer();
                  }}
                  className={rowClass(active, collapsed, compact)}
                >
                  <Icon size={16} strokeWidth={1.7} aria-hidden="true" className={iconClass(active)} />
                  {collapsed ? null : (
                    <>
                      <span className="min-w-0 flex-1 truncate">{item.label}</span>
                      <span className={countClass(active)}>
                        {getViewCount(state.conversations, item.id, state.currentAgentId)}
                      </span>
                    </>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="mt-4">
        <SectionToggle id="support-team-queues" label={supportLabels.sections.teamQueues} icon={MessageCircleQuestion} open={teamsOpen} collapsed={collapsed} compact={compact} onToggle={() => toggleSection("teams")} />
        <AnimatePresence initial={false}>
          {!collapsed && teamsOpen ? (
            <motion.div
              key="teams"
              id="support-team-queues"
              role="group"
              aria-label={supportLabels.sections.teamQueuesAria}
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={disclosure}
              className="flex flex-col overflow-hidden"
            >
              {teams.map((queue) => {
                const view = teamView(queue.id);
                const active = state.view === view;
                const Icon = TEAM_ICONS[queue.icon];
                return (
                  <button
                    key={queue.id}
                    type="button"
                    aria-current={active ? "page" : undefined}
                    onClick={() => {
                      actions.setView(view);
                      closeDrawer();
                    }}
                    className={rowClass(active, false, compact)}
                  >
                    <Icon size={16} strokeWidth={1.7} aria-hidden="true" className={iconClass(active)} />
                    <span className="min-w-0 flex-1 truncate">{queue.label}</span>
                    <span className={countClass(active)}>{queue.count}</span>
                  </button>
                );
              })}
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>

      <div className="mt-4">
        <SectionToggle id="support-waiting-on-you" label={supportLabels.sections.waiting} icon={Clock} open={waitingOpen} collapsed={collapsed} compact={compact} onToggle={() => toggleSection("waiting")} />
        <AnimatePresence initial={false}>
          {!collapsed && waitingOpen ? (
            <motion.div
              key="waiting"
              id="support-waiting-on-you"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={disclosure}
              className="overflow-hidden"
            >
              <WaitingList compact={compact} onNavigate={compact ? () => actions.setDrawer(false) : undefined} />
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </div>
  );
}
