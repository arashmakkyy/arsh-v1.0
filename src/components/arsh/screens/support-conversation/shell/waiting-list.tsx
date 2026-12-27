"use client";

import { cn } from "../cn";
import { supportLabels } from "../labels";
import { useSupport } from "../provider";
import { findCustomer, getWaitingList, type SupportWaitingState } from "../selectors";
import { Avatar } from "../ui/avatar";

const DUE_CLASSES: Record<SupportWaitingState, string> = {
  late: "text-danger",
  soon: "text-[color-mix(in_oklab,var(--warning)_85%,var(--foreground))]",
  ok: "text-muted",
};

/** "Waiting on you" rows sorted by most urgent reply target. */
export function WaitingList({ compact, onNavigate }: { compact: boolean; onNavigate?: () => void }) {
  const { state, actions } = useSupport();
  const entries = getWaitingList(state.conversations, state.currentAgentId);

  if (entries.length === 0) {
    return <p className="px-3 py-1.5 text-xs leading-5 text-muted">{supportLabels.sections.waitingEmpty}</p>;
  }

  return (
    <ul aria-label={supportLabels.sections.waitingListAria} className="flex flex-col">
      {entries.map(({ conversation, state: dueState, dueLabel }) => {
        const customer = findCustomer(state.customers, conversation.customerId);
        const name = customer?.name ?? conversation.customerId;
        const active = conversation.id === state.activeId;
        return (
          <li key={conversation.id}>
            <button
              type="button"
              aria-current={active ? "true" : undefined}
              aria-label={supportLabels.sections.waitingRowAria(name, conversation.subject, dueLabel, conversation.unread)}
              onClick={() => {
                actions.selectConversation(conversation.id, "pointer");
                onNavigate?.();
              }}
              className={cn(
                "flex w-full min-w-0 cursor-pointer items-center gap-2 rounded-[10px] ps-2 pe-2.5 text-start outline-none transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-focus",
                compact ? "h-11" : "h-8",
                active ? "bg-accent/10" : "hover:bg-foreground/5",
              )}
            >
              <Avatar name={name} src={customer?.avatarUrl} size={20} />
              <span
                className={cn(
                  "min-w-0 flex-1 truncate text-sm leading-[18px]",
                  active
                    ? "font-medium text-accent"
                    : conversation.unread
                      ? "font-medium text-foreground"
                      : "text-secondary",
                )}
              >
                {name}
              </span>
              <span className={cn("flex-none text-xs leading-4 tabular-nums", DUE_CLASSES[dueState])}>{dueLabel}</span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
