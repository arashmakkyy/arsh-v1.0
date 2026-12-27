import type { SupportConversationRecord, SupportDraftAttachment, SupportThreadItem } from "./types";
import { firstNameOf, nextId } from "./format";
import { supportLabels } from "./labels";
import { findAgent, findConversation, findCustomer, getViewConversations } from "./selectors";
import type { SupportAction, SupportState, SupportSwitchOrigin } from "./store";

const L = supportLabels;

function mapConv(
  state: SupportState,
  id: string,
  update: (conversation: SupportConversationRecord) => SupportConversationRecord,
): SupportConversationRecord[] {
  return state.conversations.map((conversation) => (conversation.id === id ? update(conversation) : conversation));
}

function appendEvent(conversation: SupportConversationRecord, text: string, time: string): SupportConversationRecord {
  const event: SupportThreadItem = { kind: "event", id: nextId("event"), text, time };
  return { ...conversation, thread: [...conversation.thread, event] };
}

function applySelection(state: SupportState, id: string | null, origin: SupportSwitchOrigin): SupportState {
  const target = findConversation(state.conversations, id);
  const base: SupportState = {
    ...state, activeId: target?.id ?? null, draft: "", attachments: [], mode: "reply", savedOpen: false, savedSlash: false,
    assignOpen: false, snoozeOpen: false, lightbox: null, typing: {}, switchOrigin: origin,
  };
  if (!target || !target.unread) return base;
  return { ...base, conversations: mapConv(state, target.id, (c) => ({ ...c, unread: false })) };
}

function reduceSend(state: SupportState, text: string, time: string, closeAfter?: boolean): SupportState {
  const active = findConversation(state.conversations, state.activeId);
  const body = text.trim();
  if (!active || !body || active.status === "closed") return state;
  const cleared = { draft: "", attachments: [] as SupportDraftAttachment[], savedOpen: false, savedSlash: false };
  if (state.mode === "note") {
    const note: SupportThreadItem = { kind: "note", id: nextId("note"), authorId: state.currentAgentId, text: body, time };
    return {
      ...state, ...cleared, announcement: L.composer.noteAnnounce,
      conversations: mapConv(state, active.id, (c) => ({ ...c, thread: [...c.thread, note] })),
    };
  }
  const message: SupportThreadItem = {
    kind: "message", id: nextId("msg"), author: "agent", text: body, time,
    delivery: active.channel === "chat" ? L.thread.sent : L.thread.sentByEmail,
    attachments: state.attachments.length > 0 ? [...state.attachments] : undefined,
  };
  const items: SupportThreadItem[] = [message];
  let status: SupportConversationRecord["status"] = active.status;
  let snoozedUntil = active.snoozedUntil ?? null;
  let announcement: string = L.composer.sentAnnounce;
  if (active.status === "snoozed") {
    status = "open";
    snoozedUntil = null;
  }
  if (closeAfter) {
    items.push({ kind: "event", id: nextId("event"), text: L.events.closedByYou, time });
    status = "closed";
    snoozedUntil = null;
    announcement = L.live.closed;
  }
  return {
    ...state, ...cleared, announcement, typing: { ...state.typing, [active.id]: false },
    conversations: mapConv(state, active.id, (c) => ({ ...c, status, snoozedUntil, waitingMinutes: null, thread: [...c.thread, ...items] })),
  };
}

/** Conversation-domain actions. Returns null when the action belongs to the UI slice. */
export function reduceConversation(state: SupportState, action: SupportAction): SupportState | null {
  switch (action.type) {
    case "select":
      if (action.id === state.activeId) return { ...state, assignOpen: false, snoozeOpen: false };
      return applySelection(state, action.id, action.origin);
    case "setView": {
      const list = getViewConversations(state.conversations, action.view, state.currentAgentId);
      if (list.some((c) => c.id === state.activeId)) return { ...state, view: action.view, assignOpen: false, snoozeOpen: false };
      return { ...applySelection(state, list[0]?.id ?? null, "init"), view: action.view };
    }
    case "send":
      return reduceSend(state, action.text, action.time, action.closeAfter);
    case "markSeen": {
      const conv = findConversation(state.conversations, action.conversationId);
      if (!conv || conv.status === "closed") return state;
      let lastIndex = -1;
      conv.thread.forEach((item, index) => {
        if (item.kind === "message" && item.author === "agent") lastIndex = index;
      });
      const thread = conv.thread.map((item, index) =>
        index === lastIndex && item.kind === "message" ? { ...item, delivery: L.thread.seenBy(action.firstName) } : item,
      );
      return { ...state, conversations: mapConv(state, conv.id, (c) => ({ ...c, thread })), typing: { ...state.typing, [conv.id]: true } };
    }
    case "receiveCustomer": {
      const conv = findConversation(state.conversations, action.conversationId);
      if (!conv) return state;
      const typing = { ...state.typing, [conv.id]: false };
      if (conv.status === "closed") return { ...state, typing };
      const message: SupportThreadItem = { kind: "message", id: nextId("msg"), author: "customer", text: action.text, time: action.time };
      const woke = conv.status === "snoozed";
      return {
        ...state, typing, announcement: action.announcement,
        conversations: mapConv(state, conv.id, (c) => ({
          ...c, status: woke ? "open" : c.status, snoozedUntil: woke ? null : c.snoozedUntil,
          waitingMinutes: 0, unread: false, thread: [...c.thread, message],
        })),
      };
    }
    case "togglePriority": {
      const active = findConversation(state.conversations, state.activeId);
      if (!active) return state;
      const priority = !active.priority;
      return {
        ...state,
        announcement: priority ? L.live.priorityOn : L.live.priorityOff,
        conversations: mapConv(state, active.id, (c) => ({ ...c, priority })),
      };
    }
    case "toggleClose": {
      const active = findConversation(state.conversations, state.activeId);
      if (!active) return state;
      const reopening = active.status === "closed";
      const updated = appendEvent(active, reopening ? L.events.reopenedByYou : L.events.closedByYou, action.time);
      updated.status = reopening ? "open" : "closed";
      updated.snoozedUntil = null;
      return {
        ...state,
        conversations: mapConv(state, active.id, () => updated),
        draft: reopening ? state.draft : "",
        attachments: reopening ? state.attachments : [],
        savedOpen: false, savedSlash: false, typing: { ...state.typing, [active.id]: false },
        announcement: reopening ? L.live.reopened : L.live.closed,
      };
    }
    case "unsnooze": {
      const active = findConversation(state.conversations, state.activeId);
      if (!active || active.status !== "snoozed") return state;
      const updated = appendEvent(active, L.events.unsnoozedByYou, action.time);
      updated.status = "open";
      updated.snoozedUntil = null;
      return { ...state, conversations: mapConv(state, active.id, () => updated), announcement: L.events.unsnoozedByYou };
    }
    case "assign": {
      const active = findConversation(state.conversations, state.activeId);
      if (!active) return state;
      if (active.assignee === action.agentId) return { ...state, assignOpen: false, snoozeOpen: false };
      const isSelf = action.agentId === state.currentAgentId;
      const agent = findAgent(state.agents, action.agentId);
      const name = isSelf ? L.thread.selfLower : agent?.name ?? action.agentId ?? "";
      const text = action.agentId === null ? L.events.unassignedByYou : L.events.assignedTo(name);
      const updated = appendEvent({ ...active, assignee: action.agentId }, text, action.time);
      return {
        ...state, conversations: mapConv(state, active.id, () => updated), assignOpen: false, snoozeOpen: false,
        announcement: action.agentId === null ? L.live.unassigned : L.live.assigned(name),
      };
    }
    case "snooze": {
      const active = findConversation(state.conversations, state.activeId);
      if (!active) return state;
      const updated = appendEvent({ ...active, status: "snoozed", snoozedUntil: action.until }, L.events.snoozedUntil(action.label), action.time);
      return {
        ...state, conversations: mapConv(state, active.id, () => updated), assignOpen: false, snoozeOpen: false,
        savedOpen: false, savedSlash: false, typing: { ...state.typing, [active.id]: false },
        announcement: L.live.snoozed(action.until),
      };
    }
    case "resync": {
      const customer = findCustomer(state.customers, action.customerId);
      if (!customer?.calendar) return state;
      const account = customer.calendar.account;
      const entry = {
        id: nextId("activity"), group: "Today", text: L.panel.resyncActivity, when: action.time,
        icon: "google" as const, category: "product" as const,
      };
      const customers = state.customers.map((item) => {
        if (item.id !== customer.id) return item;
        return { ...item, calendar: item.calendar ? { ...item.calendar, detail: L.panel.resyncResult(account) } : undefined, activity: [entry, ...item.activity] };
      });
      const active = findConversation(state.conversations, state.activeId);
      const eventText = L.events.resyncedFor(firstNameOf(customer.name));
      const conversations =
        active && active.customerId === customer.id
          ? mapConv(state, active.id, (c) => appendEvent(c, eventText, action.time))
          : state.conversations;
      return { ...state, customers, conversations, announcement: L.live.resynced };
    }
    case "toggleIssueLink": {
      const customer = findCustomer(state.customers, action.customerId);
      if (!customer?.issue) return state;
      const linked = !(state.unlinked[customer.id] ?? false);
      return {
        ...state, unlinked: { ...state.unlinked, [customer.id]: linked },
        announcement: linked ? L.live.unlinked : L.live.linked(customer.issue.key),
      };
    }
    case "updateNote":
      return {
        ...state,
        customers: state.customers.map((customer) => (customer.id === action.customerId ? { ...customer, note: action.note } : customer)),
      };
    default:
      return null;
  }
}
