"use client";

import { createContext, useContext, type ReactNode, type RefObject } from "react";
import type { HelpArticle } from "./data-replies";
import type { SupportView } from "./selectors";
import type {
  SupportAction,
  SupportActivityFilter,
  SupportComposerMode,
  SupportLightboxState,
  SupportMenuId,
  SupportProfileTab,
  SupportState,
  SupportSwitchOrigin,
} from "./store";

export type SavedReplyMode = "replace" | "slash";

export interface SupportActions {
  selectConversation: (id: string, origin: SupportSwitchOrigin) => void;
  setView: (view: SupportView) => void;
  stepConversation: (step: 1 | -1) => void;
  nextConversation: () => void;
  setMode: (mode: SupportComposerMode) => void;
  openComposer: (mode: SupportComposerMode) => void;
  setDraft: (draft: string) => void;
  addFiles: (files: FileList | File[]) => void;
  addArticle: (article: HelpArticle) => void;
  removeAttachment: (id: string) => void;
  setSavedOpen: (open: boolean, viaSlash?: boolean) => void;
  applySavedReply: (text: string, mode: SavedReplyMode) => void;
  sendReply: (closeAfter?: boolean) => void;
  togglePriority: () => void;
  toggleClose: () => void;
  assignAgent: (agentId: string | null) => void;
  snoozeUntil: (label: string, until: string) => void;
  unsnooze: () => void;
  setMenu: (menu: SupportMenuId, open: boolean) => void;
  setPanelOpen: (open: boolean) => void;
  toggleSidebar: () => void;
  setDrawer: (open: boolean) => void;
  setAway: (away: boolean) => void;
  setShortcutsOpen: (open: boolean) => void;
  setProfileTab: (tab: SupportProfileTab) => void;
  setActivityFilter: (filter: SupportActivityFilter) => void;
  resyncCalendar: (customerId: string) => void;
  toggleIssueLink: (customerId: string) => void;
  updateNote: (customerId: string, note: string) => void;
  openLightbox: (lightbox: SupportLightboxState) => void;
  closeLightbox: () => void;
  announce: (text: string) => void;
  focusComposer: () => void;
}

export interface SupportContextValue {
  state: SupportState;
  dispatch: (action: SupportAction) => void;
  actions: SupportActions;
  rootRef: RefObject<HTMLDivElement | null>;
  portalRef: RefObject<HTMLDivElement | null>;
  textareaRef: RefObject<HTMLTextAreaElement | null>;
}

const SupportContext = createContext<SupportContextValue | null>(null);

export function SupportProvider({ value, children }: { value: SupportContextValue; children: ReactNode }) {
  return <SupportContext.Provider value={value}>{children}</SupportContext.Provider>;
}

export function useSupport(): SupportContextValue {
  const value = useContext(SupportContext);
  if (!value) throw new Error("useSupport must be used inside SupportProvider.");
  return value;
}
