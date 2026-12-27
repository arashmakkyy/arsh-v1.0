"use client";

import { Check, CircleDashed, Clock, Flag } from "lucide-react";
import { cn } from "../cn";
import { supportLabels } from "../labels";
import { useSupportLayout } from "../layout";
import { useSupport } from "../provider";
import { formatWaitingDue } from "../selectors";
import type { SupportChannel, SupportConversationRecord } from "../types";

const L = supportLabels;
const REPLY_TARGET_MINUTES: Record<SupportChannel, number> = { chat: 15, email: 240 };
const CHIP_BASE =
  "inline-flex h-7 flex-none items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 text-xs font-medium leading-none";

function StatusChip({ conversation }: { conversation: SupportConversationRecord }) {
  const waitingMinutes = conversation.status === "open" ? conversation.waitingMinutes : null;

  if (conversation.status === "closed") {
    return (
      <span className={cn(CHIP_BASE, "border-success/25 bg-success/10 text-success")}>
        <Check size={14} strokeWidth={2} aria-hidden="true" className="flex-none" />
        {L.thread.status.closed}
      </span>
    );
  }

  if (conversation.status === "snoozed") {
    return (
      <span className={cn(CHIP_BASE, "border-border bg-foreground/5 text-secondary")}>
        <Clock size={14} strokeWidth={1.8} aria-hidden="true" className="flex-none" />
        {L.thread.status.snoozed}
      </span>
    );
  }

  if (waitingMinutes === null) {
    return (
      <span className={cn(CHIP_BASE, "border-border bg-foreground/5 text-secondary")}>
        <CircleDashed size={14} strokeWidth={1.8} aria-hidden="true" className="flex-none" />
        {L.thread.status.open}
      </span>
    );
  }

  const due = formatWaitingDue(REPLY_TARGET_MINUTES[conversation.channel] - waitingMinutes);
  return (
    <span className={cn(CHIP_BASE, "border-accent/20 bg-accent/10 text-accent")}>
      <CircleDashed size={14} strokeWidth={1.8} aria-hidden="true" className="flex-none" />
      {L.thread.waiting(due.label)}
    </span>
  );
}

/** Subject line with the status, waiting countdown and priority toggle chips. */
export function ThreadIntro({ conversation }: { conversation: SupportConversationRecord }) {
  const { actions } = useSupport();
  const { tiny } = useSupportLayout();
  const flagged = conversation.priority;

  return (
    <div className={cn("mb-0 flex flex-wrap items-center gap-3 border-0 pb-1", tiny && "gap-x-3 gap-y-1")}>
      <h2
        className={cn(
          "min-w-0 text-balance font-medium leading-[1.3] tracking-[-0.012em] text-foreground",
          tiny ? "text-md" : "text-xl",
        )}
      >
        {conversation.subject}
      </h2>
      <div className={cn("flex flex-wrap items-center gap-3", tiny && "gap-x-3 gap-y-2")}>
        <StatusChip conversation={conversation} />
        <button
          type="button"
          aria-pressed={flagged}
          onClick={actions.togglePriority}
          className={cn(
            CHIP_BASE,
            "cursor-pointer outline-none transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-focus",
            flagged
              ? "border-accent/20 bg-accent/10 text-accent"
              : "border-transparent bg-foreground/5 text-secondary hover:bg-foreground/[0.08] hover:text-foreground",
          )}
        >
          <Flag size={14} strokeWidth={1.8} aria-hidden="true" className="flex-none" />
          {flagged ? L.thread.priority : L.thread.markPriority}
        </button>
      </div>
    </div>
  );
}
