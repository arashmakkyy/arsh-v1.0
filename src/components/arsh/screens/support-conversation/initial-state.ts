import type { SupportAgent, SupportConversationRecord, SupportCustomer } from "./types";
import { SEED_AGENTS } from "./data-agents";
import { SEED_CONVERSATIONS } from "./data-conversations";
import { SEED_CUSTOMERS } from "./data-customers";
import type { SupportState } from "./store";

export interface SupportInitOptions {
  conversations?: SupportConversationRecord[];
  customers?: SupportCustomer[];
  agents?: SupportAgent[];
  currentAgent?: string;
  defaultConversationId?: string;
  workspace?: string;
}

export const DEFAULT_WORKSPACE = "Kitewing";
export const DEFAULT_VIEW = "inbox";

/** Build the first render state from the optional screen props and sample data. */
export function createInitialSupportState(options: SupportInitOptions = {}): SupportState {
  const agents = options.agents && options.agents.length > 0 ? options.agents : SEED_AGENTS;
  const customers = options.customers ?? SEED_CUSTOMERS;
  const conversations = options.conversations ?? SEED_CONVERSATIONS;
  const preferred = agents.find((agent) => agent.id === options.currentAgent);
  const currentAgentId = preferred?.id ?? agents[0]?.id ?? "you";
  const requested = conversations.find((conversation) => conversation.id === options.defaultConversationId);
  const activeId = requested?.id ?? conversations[0]?.id ?? null;
  return {
    workspace: options.workspace ?? DEFAULT_WORKSPACE,
    agents,
    customers,
    currentAgentId,
    conversations,
    view: DEFAULT_VIEW,
    activeId,
    mode: "reply",
    draft: "",
    attachments: [],
    panelOpen: false,
    sidebarCollapsed: false,
    drawerOpen: false,
    profileTab: "profile",
    activityFilter: "all",
    away: false,
    typing: {},
    assignOpen: false,
    snoozeOpen: false,
    shortcutsOpen: false,
    savedOpen: false,
    savedSlash: false,
    lightbox: null,
    announcement: "",
    switchOrigin: "init",
    unlinked: {},
  };
}
