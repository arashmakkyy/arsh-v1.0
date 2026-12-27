import type {
  SupportActivityCategory,
  SupportActivityItem,
  SupportAgent,
  SupportChannel,
  SupportConversationRecord,
  SupportCustomer,
} from "./types";
import { fallbackTeamLabel, supportLabels } from "./labels";

export type StandardViewId = "inbox" | "mentions" | "unassigned" | "open" | "snoozed" | "closed";
export type SupportView = StandardViewId | `team:${string}`;
export type SupportWaitingState = "ok" | "soon" | "late";
export type SupportTeamTone = "sky" | "violet" | "teal";
export type SupportTeamIcon = "calendar" | "card" | "message";

export const STANDARD_VIEW_IDS: StandardViewId[] = ["inbox", "mentions", "unassigned", "open", "snoozed", "closed"];

const VIEW_LABELS: Record<StandardViewId, string> = {
  inbox: supportLabels.nav.inbox,
  mentions: supportLabels.nav.mentions,
  unassigned: supportLabels.nav.unassigned,
  open: supportLabels.nav.open,
  snoozed: supportLabels.nav.snoozed,
  closed: supportLabels.nav.closed,
};

const TEAM_PRESETS: Record<string, { label: string; tone: SupportTeamTone; icon: SupportTeamIcon }> = {
  scheduling: { label: "Scheduling", tone: "sky", icon: "calendar" },
  billing: { label: "Billing", tone: "violet", icon: "card" },
  messaging: { label: "Messaging", tone: "teal", icon: "message" },
};

const TEAM_ORDER = ["scheduling", "billing", "messaging"];
const TEAM_TONES: SupportTeamTone[] = ["sky", "violet", "teal"];
const REPLY_TARGET_MINUTES: Record<SupportChannel, number> = { chat: 15, email: 240 };
const SOON_MINUTES = 5;

export interface SupportTeamQueue {
  id: string;
  label: string;
  count: number;
  tone: SupportTeamTone;
  icon: SupportTeamIcon;
}

export interface SupportWaitingEntry {
  conversation: SupportConversationRecord;
  remaining: number;
  state: SupportWaitingState;
  dueLabel: string;
}

export interface SupportActivityGroup {
  group: string;
  items: SupportActivityItem[];
}

export function teamView(teamId: string): SupportView {
  return `team:${teamId}`;
}

export function isTeamView(view: SupportView): view is `team:${string}` {
  return view.startsWith("team:");
}

export function teamIdOfView(view: SupportView): string | null {
  return isTeamView(view) ? view.slice("team:".length) : null;
}

export function viewLabel(view: SupportView): string {
  if (!isTeamView(view)) return VIEW_LABELS[view];
  const id = teamIdOfView(view) ?? "";
  return TEAM_PRESETS[id]?.label ?? fallbackTeamLabel(id);
}

/** Whether a conversation belongs to an inbox view or team queue. */
export function matchesView(conversation: SupportConversationRecord, view: SupportView, currentAgentId: string): boolean {
  if (isTeamView(view)) {
    return conversation.status === "open" && conversation.team === teamIdOfView(view);
  }
  switch (view) {
    case "inbox":
      return conversation.status === "open" && conversation.assignee === currentAgentId;
    case "mentions":
      return conversation.mention && conversation.status !== "closed";
    case "unassigned":
      return conversation.status === "open" && conversation.assignee === null;
    case "open":
      return conversation.status === "open";
    case "snoozed":
      return conversation.status === "snoozed";
    case "closed":
      return conversation.status === "closed";
    default:
      return false;
  }
}

export function getViewConversations(
  conversations: SupportConversationRecord[],
  view: SupportView,
  currentAgentId: string,
): SupportConversationRecord[] {
  return conversations.filter((conversation) => matchesView(conversation, view, currentAgentId));
}

export function getViewCount(
  conversations: SupportConversationRecord[],
  view: SupportView,
  currentAgentId: string,
): number {
  return getViewConversations(conversations, view, currentAgentId).length;
}

/** The single most specific view a conversation belongs to, in priority order. */
export function viewForConversation(conversation: SupportConversationRecord, currentAgentId: string): SupportView {
  for (const view of STANDARD_VIEW_IDS) {
    if (matchesView(conversation, view, currentAgentId)) return view;
  }
  return teamView(conversation.team);
}

function durationValue(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  const due = supportLabels.thread.due;
  if (hours <= 0) return due.minutes(rest);
  return rest > 0 ? `${due.hours(hours)} ${due.minutes(rest)}` : due.hours(hours);
}

/** Turn minutes left (negative when late) into the sidebar countdown label and tone. */
export function formatWaitingDue(remaining: number): { state: SupportWaitingState; label: string } {
  const due = supportLabels.thread.due;
  const value = durationValue(Math.abs(remaining));
  if (remaining < 0) return { state: "late", label: due.late(value) };
  return { state: remaining <= SOON_MINUTES ? "soon" : "ok", label: due.left(value) };
}

/** Open conversations waiting on you or on nobody, most overdue first. */
export function getWaitingList(
  conversations: SupportConversationRecord[],
  currentAgentId: string,
): SupportWaitingEntry[] {
  const entries: SupportWaitingEntry[] = [];
  for (const conversation of conversations) {
    if (conversation.status !== "open" || conversation.waitingMinutes == null) continue;
    if (conversation.assignee !== null && conversation.assignee !== currentAgentId) continue;
    const target = REPLY_TARGET_MINUTES[conversation.channel];
    const remaining = target - conversation.waitingMinutes;
    const due = formatWaitingDue(remaining);
    entries.push({ conversation, remaining, state: due.state, dueLabel: due.label });
  }
  return entries.sort((a, b) => a.remaining - b.remaining);
}

/** Team queues always show the built-ins, plus any extra team ids the data references. */
export function getTeamQueues(conversations: SupportConversationRecord[]): SupportTeamQueue[] {
  const ids = [...TEAM_ORDER];
  for (const conversation of conversations) {
    if (!ids.includes(conversation.team)) ids.push(conversation.team);
  }
  return ids.map((id, index) => {
    const preset = TEAM_PRESETS[id];
    return {
      id,
      label: preset?.label ?? fallbackTeamLabel(id),
      count: conversations.filter((item) => item.status === "open" && item.team === id).length,
      tone: preset?.tone ?? TEAM_TONES[index % TEAM_TONES.length] ?? "sky",
      icon: preset?.icon ?? "message",
    };
  });
}

export function getCurrentAgent(agents: SupportAgent[], currentAgentId: string): SupportAgent {
  return (
    agents.find((agent) => agent.id === currentAgentId) ??
    agents[0] ?? { id: currentAgentId, name: supportLabels.header.you }
  );
}

export function findConversation(
  conversations: SupportConversationRecord[],
  id: string | null,
): SupportConversationRecord | null {
  if (!id) return null;
  return conversations.find((conversation) => conversation.id === id) ?? null;
}

export function findCustomer(customers: SupportCustomer[], id: string | undefined): SupportCustomer | null {
  if (!id) return null;
  return customers.find((customer) => customer.id === id) ?? null;
}

export function findAgent(agents: SupportAgent[], id: string | null | undefined): SupportAgent | null {
  if (!id) return null;
  return agents.find((agent) => agent.id === id) ?? null;
}

/** Filter timeline items by activity category, keeping the original order. */
export function filterActivity(items: SupportActivityItem[], filter: "all" | SupportActivityCategory): SupportActivityItem[] {
  if (filter === "all") return items;
  return items.filter((item) => item.category === filter);
}

/** Bucket timeline items under their group title, preserving first-appearance order. */
export function groupActivity(items: SupportActivityItem[]): SupportActivityGroup[] {
  const groups: SupportActivityGroup[] = [];
  for (const item of items) {
    const existing = groups.find((group) => group.group === item.group);
    if (existing) {
      existing.items.push(item);
    } else {
      groups.push({ group: item.group, items: [item] });
    }
  }
  return groups;
}

/** Neighbor conversation id inside an ordered list, wrapping around at the ends. */
export function neighborId(list: SupportConversationRecord[], activeId: string | null, step: 1 | -1): string | null {
  if (list.length === 0) return null;
  const index = list.findIndex((item) => item.id === activeId);
  if (index === -1) return (step > 0 ? list[0] : list[list.length - 1])?.id ?? null;
  const next = (index + step + list.length) % list.length;
  return list[next]?.id ?? null;
}
