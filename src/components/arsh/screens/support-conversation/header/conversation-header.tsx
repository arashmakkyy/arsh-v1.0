"use client";

import { Menu } from "lucide-react";
import { cn } from "../cn";
import { supportLabels } from "../labels";
import { useSupportLayout } from "../layout";
import { useSupport } from "../provider";
import { findConversation, findCustomer } from "../selectors";
import { HeaderActions } from "./header-actions";

const L = supportLabels;

/** Subject header with the customer name, company, stepper and conversation actions. */
export function ConversationHeader() {
  const { state, actions } = useSupport();
  const { compact, mobile } = useSupportLayout();
  const active = findConversation(state.conversations, state.activeId);
  const customer = active ? findCustomer(state.customers, active.customerId) : null;

  return (
    <header
      className={cn(
        "flex flex-none items-center border-b border-border bg-background",
        mobile
          ? "flex-wrap gap-x-1.5 gap-y-1.5 px-2 py-1.5"
          : compact
            ? "min-h-16 gap-x-2 px-3 py-2.5"
            : "h-20 gap-3 px-8",
      )}
    >
      {compact ? (
        <button
          type="button"
          onClick={() => actions.setDrawer(true)}
          aria-label={L.sidebar.openNav}
          className="grid size-11 flex-none cursor-pointer place-items-center rounded-control text-secondary outline-none transition-colors duration-150 hover:bg-foreground/5 hover:text-foreground focus-visible:ring-2 focus-visible:ring-focus"
        >
          <Menu size={18} strokeWidth={1.7} aria-hidden="true" />
        </button>
      ) : null}

      <div className={cn("flex min-w-0 flex-1 items-baseline gap-2", mobile && "basis-[8rem]")}>
        <h1 className="min-w-0 truncate text-xl font-medium leading-[26px] tracking-[-0.02em] text-foreground">
          {active && customer ? customer.name : L.header.emptyTitle}
        </h1>
        {active && customer && !mobile ? (
          <span className="min-w-0 truncate text-sm leading-[18px] text-muted">{customer.company}</span>
        ) : null}
      </div>

      {active ? <HeaderActions active={active} /> : null}
    </header>
  );
}
