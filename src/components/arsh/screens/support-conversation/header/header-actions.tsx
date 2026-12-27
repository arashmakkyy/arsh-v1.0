"use client";

import { Check, ChevronDown, ChevronUp, PanelRight, RotateCcw } from "lucide-react";
import { cn } from "../cn";
import { supportLabels } from "../labels";
import { useSupportLayout } from "../layout";
import { useSupport } from "../provider";
import { getViewConversations } from "../selectors";
import type { SupportConversationRecord } from "../types";
import { Button } from "../ui/button";
import { AssignMenu } from "./assign-menu";
import { SnoozeMenu } from "./snooze-menu";

const L = supportLabels;

function Stepper({ activeId }: { activeId: string | null }) {
  const { state, actions } = useSupport();
  const list = getViewConversations(state.conversations, state.view, state.currentAgentId);
  const index = list.findIndex((item) => item.id === activeId);
  const atStart = index <= 0;
  const atEnd = index === -1 || index >= list.length - 1;
  const base =
    "grid h-8 w-8 flex-none cursor-pointer place-items-center rounded-lg text-muted outline-none transition-colors duration-150 hover:bg-foreground/5 hover:text-foreground focus-visible:ring-2 focus-visible:ring-focus disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-transparent disabled:hover:text-muted";

  return (
    <div className="me-1 flex flex-none items-center">
      <button
        type="button"
        aria-label={L.header.previous}
        disabled={atStart}
        onClick={() => actions.stepConversation(-1)}
        className={base}
      >
        <ChevronUp size={16} strokeWidth={1.7} aria-hidden="true" />
      </button>
      <button
        type="button"
        aria-label={L.header.next}
        disabled={atEnd}
        onClick={() => actions.stepConversation(1)}
        className={base}
      >
        <ChevronDown size={16} strokeWidth={1.7} aria-hidden="true" />
      </button>
    </div>
  );
}

function CloseButton({ status }: { status: SupportConversationRecord["status"] }) {
  const { actions } = useSupport();
  const { compact } = useSupportLayout();
  const closed = status === "closed";
  const label = closed ? L.header.reopen : L.header.close;
  const Icon = closed ? RotateCcw : Check;

  return (
    <Button
      variant={closed ? "secondary" : "primary"}
      size="sm"
      aria-label={compact ? (closed ? L.header.reopenAria : L.header.closeAria) : undefined}
      onClick={actions.toggleClose}
      className={cn("rounded-full", compact ? "h-11 w-11 min-w-11 rounded-control px-0" : "min-w-[92px] gap-1.5 px-4")}
    >
      <Icon size={compact ? 16 : 14} strokeWidth={2} aria-hidden="true" className="flex-none" />
      {compact ? null : <span>{label}</span>}
    </Button>
  );
}

function PanelToggle() {
  const { state, actions } = useSupport();
  const { compact } = useSupportLayout();
  const open = state.panelOpen;
  return (
    <Button
      variant="ghost"
      size="sm"
      aria-label={open ? L.header.hideCustomer : L.header.showCustomer}
      aria-pressed={open}
      onClick={() => actions.setPanelOpen(!open)}
      className={cn(
        "px-0",
        compact ? "h-11 w-11 min-w-11 rounded-control" : "h-8 w-8 min-w-8 rounded-lg",
        open && "bg-foreground/5 text-foreground",
      )}
    >
      <PanelRight size={16} strokeWidth={1.7} aria-hidden="true" className="rtl:-scale-x-100" />
    </Button>
  );
}

/** Previous/next stepper plus assign, snooze, close and customer panel controls. */
export function HeaderActions({ active }: { active: SupportConversationRecord }) {
  const { compact, mobile } = useSupportLayout();

  return (
    <div className={cn("flex flex-none items-center", mobile && "ms-auto")}>
      {mobile ? null : <Stepper activeId={active.id} />}
      <div className={cn("flex items-center", compact ? "gap-0.5" : "gap-1.5")}>
        <AssignMenu active={active} />
        <SnoozeMenu active={active} />
        <CloseButton status={active.status} />
        <PanelToggle />
      </div>
    </div>
  );
}
