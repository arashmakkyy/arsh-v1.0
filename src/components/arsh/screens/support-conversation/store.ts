import type {
  SupportActivityCategory,
  SupportAgent,
  SupportConversationRecord,
  SupportCustomer,
  SupportDraftAttachment,
} from "./types";
import type { SupportView } from "./selectors";
import { reduceConversation } from "./conversation-reducer";

export type SupportComposerMode = "reply" | "note";
export type SupportActivityFilter = "all" | SupportActivityCategory;
export type SupportProfileTab = "profile" | "activity";
export type SupportSwitchOrigin = "init" | "pointer" | "keyboard";
export type SupportMenuId = "assign" | "snooze";

export interface SupportLightboxState {
  name: string;
  size: string;
  sharedBy: string;
  time: string;
}

export interface SupportState {
  workspace: string;
  agents: SupportAgent[];
  customers: SupportCustomer[];
  currentAgentId: string;
  conversations: SupportConversationRecord[];
  view: SupportView;
  activeId: string | null;
  mode: SupportComposerMode;
  draft: string;
  attachments: SupportDraftAttachment[];
  panelOpen: boolean;
  sidebarCollapsed: boolean;
  drawerOpen: boolean;
  profileTab: SupportProfileTab;
  activityFilter: SupportActivityFilter;
  away: boolean;
  typing: Record<string, boolean>;
  assignOpen: boolean;
  snoozeOpen: boolean;
  shortcutsOpen: boolean;
  savedOpen: boolean;
  savedSlash: boolean;
  lightbox: SupportLightboxState | null;
  announcement: string;
  switchOrigin: SupportSwitchOrigin;
  unlinked: Record<string, boolean>;
}

export type SupportAction =
  | { type: "select"; id: string; origin: SupportSwitchOrigin }
  | { type: "setView"; view: SupportView }
  | { type: "setMode"; mode: SupportComposerMode }
  | { type: "setDraft"; draft: string }
  | { type: "addAttachments"; items: SupportDraftAttachment[] }
  | { type: "removeAttachment"; id: string }
  | { type: "send"; text: string; time: string; closeAfter?: boolean }
  | { type: "markSeen"; conversationId: string; firstName: string }
  | { type: "receiveCustomer"; conversationId: string; text: string; time: string; announcement: string }
  | { type: "togglePriority" }
  | { type: "toggleClose"; time: string }
  | { type: "unsnooze"; time: string }
  | { type: "assign"; agentId: string | null; time: string }
  | { type: "snooze"; label: string; until: string; time: string }
  | { type: "resync"; customerId: string; time: string }
  | { type: "toggleIssueLink"; customerId: string }
  | { type: "updateNote"; customerId: string; note: string }
  | { type: "togglePanel"; open?: boolean }
  | { type: "toggleSidebar" }
  | { type: "setDrawer"; open: boolean }
  | { type: "setProfileTab"; tab: SupportProfileTab }
  | { type: "setActivityFilter"; filter: SupportActivityFilter }
  | { type: "setAway"; away: boolean }
  | { type: "setMenu"; menu: SupportMenuId; open: boolean }
  | { type: "setShortcutsOpen"; open: boolean }
  | { type: "setSavedOpen"; open: boolean; viaSlash?: boolean }
  | { type: "openLightbox"; lightbox: SupportLightboxState }
  | { type: "closeLightbox" }
  | { type: "announce"; text: string }
  | { type: "clearTyping"; conversationId?: string };

export function supportReducer(state: SupportState, action: SupportAction): SupportState {
  const handled = reduceConversation(state, action);
  if (handled) return handled;
  switch (action.type) {
    case "setMode":
      return { ...state, mode: action.mode, savedOpen: false, savedSlash: false };
    case "setDraft":
      return { ...state, draft: action.draft };
    case "addAttachments":
      return { ...state, attachments: [...state.attachments, ...action.items] };
    case "removeAttachment":
      return { ...state, attachments: state.attachments.filter((item) => item.id !== action.id) };
    case "togglePanel":
      return { ...state, panelOpen: action.open ?? !state.panelOpen };
    case "toggleSidebar":
      return { ...state, sidebarCollapsed: !state.sidebarCollapsed };
    case "setDrawer":
      return { ...state, drawerOpen: action.open };
    case "setProfileTab":
      return { ...state, profileTab: action.tab };
    case "setActivityFilter":
      return { ...state, activityFilter: action.filter };
    case "setAway":
      return { ...state, away: action.away };
    case "setMenu":
      return action.menu === "assign"
        ? { ...state, assignOpen: action.open, snoozeOpen: false }
        : { ...state, snoozeOpen: action.open, assignOpen: false };
    case "setShortcutsOpen":
      return { ...state, shortcutsOpen: action.open, assignOpen: false, snoozeOpen: false };
    case "setSavedOpen":
      return action.open
        ? { ...state, savedOpen: true, savedSlash: action.viaSlash ?? false }
        : { ...state, savedOpen: false, savedSlash: false };
    case "openLightbox":
      return {
        ...state,
        lightbox: action.lightbox,
        assignOpen: false,
        snoozeOpen: false,
        savedOpen: false,
        savedSlash: false,
      };
    case "closeLightbox":
      return { ...state, lightbox: null };
    case "announce":
      return { ...state, announcement: action.text };
    case "clearTyping":
      if (!action.conversationId) return { ...state, typing: {} };
      return { ...state, typing: { ...state.typing, [action.conversationId]: false } };
    default:
      return state;
  }
}
