"use client";

import type { ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { motionTokens, pickTransition } from "../motion";
import { useSupport } from "../provider";
import { findAgent, findCustomer } from "../selectors";
import type { SupportConversationRecord, SupportThreadItem } from "../types";
import { DayDividerRow, EventRow } from "./event-row";
import { MessageRow } from "./message-row";
import { NoteRow } from "./note-row";

interface ThreadItemProps {
  item: SupportThreadItem;
  conversation: SupportConversationRecord;
  /** True for items appended after the conversation first rendered. */
  entering: boolean;
  /** True when the previous thread item is a message by the same author. */
  grouped: boolean;
}

/** One numbered thread entry; fresh messages, notes and events rise in on a smooth spring. */
export function ThreadItem({ item, conversation, entering, grouped }: ThreadItemProps) {
  const { state } = useSupport();
  const reduced = useReducedMotion();

  if (item.kind === "day") {
    return (
      <li>
        <DayDividerRow item={item} />
      </li>
    );
  }

  let content: ReactNode;
  if (item.kind === "message") {
    const customer = findCustomer(state.customers, conversation.customerId);
    content = (
      <MessageRow
        item={item}
        grouped={grouped}
        customerName={customer?.name ?? conversation.customerId}
        customerSrc={customer?.avatarUrl}
      />
    );
  } else if (item.kind === "note") {
    const author = findAgent(state.agents, item.authorId);
    content = (
      <NoteRow
        item={item}
        authorName={author?.name ?? item.authorId}
        authorSrc={author?.avatarUrl}
        isSelf={item.authorId === state.currentAgentId}
      />
    );
  } else {
    content = <EventRow item={item} />;
  }

  const rise = entering && !reduced;
  const spring = pickTransition(reduced, motionTokens.spring.smooth, motionTokens.reduced.instant);

  return (
    <motion.li initial={rise ? { opacity: 0, y: 6 } : false} animate={{ opacity: 1, y: 0 }} transition={spring}>
      {content}
    </motion.li>
  );
}
