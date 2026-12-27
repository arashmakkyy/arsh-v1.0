"use client";

import { useCallback, useEffect, useMemo, useReducer, useRef } from "react";
import type { SupportConversationProps, SupportConversationRecord } from "./types";
import type { HelpArticle } from "./data-replies";
import { fileToDraftAttachment, firstNameOf, nowTime } from "./format";
import { supportLabels } from "./labels";
import { findConversation, findCustomer, getViewConversations, neighborId } from "./selectors";
import { createInitialSupportState } from "./initial-state";
import type { SupportActions, SupportContextValue, SavedReplyMode } from "./provider";
import { supportReducer } from "./store";

interface ScriptedEntry {
  index: number;
  timers: number[];
}

export function useSupportController(props: SupportConversationProps): SupportContextValue {
  const [state, dispatch] = useReducer(supportReducer, props, (initial) =>
    createInitialSupportState({
      conversations: initial.defaultConversations,
      customers: initial.customers,
      agents: initial.agents,
      currentAgent: initial.currentAgent,
      defaultConversationId: initial.defaultConversationId,
      workspace: initial.workspace,
    }),
  );
  const stateRef = useRef(state);
  stateRef.current = state;
  const callbacksRef = useRef({ onSend: props.onSend, onResolve: props.onResolve });
  callbacksRef.current = { onSend: props.onSend, onResolve: props.onResolve };
  const rootRef = useRef<HTMLDivElement>(null);
  const portalRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const scriptedRef = useRef<Record<string, ScriptedEntry>>({});

  const cancelTimers = useCallback((conversationId?: string) => {
    const entries = scriptedRef.current;
    const ids = conversationId ? [conversationId] : Object.keys(entries);
    for (const id of ids) {
      const entry = entries[id];
      if (!entry) continue;
      entry.timers.forEach((timer) => window.clearTimeout(timer));
      entry.timers = [];
    }
  }, []);

  useEffect(() => () => cancelTimers(), [cancelTimers]);

  const focusComposer = useCallback(() => {
    const focus = () => {
      const field = textareaRef.current;
      if (!field) return;
      field.focus();
      field.setSelectionRange(field.value.length, field.value.length);
    };
    focus();
    window.requestAnimationFrame(focus);
  }, []);

  const selectConversation = useCallback(
    (id: string, origin: "init" | "pointer" | "keyboard") => {
      if (id !== stateRef.current.activeId) {
        cancelTimers();
        dispatch({ type: "clearTyping" });
      }
      dispatch({ type: "select", id, origin });
    },
    [cancelTimers],
  );

  const stepWith = useCallback(
    (step: 1 | -1, origin: "pointer" | "keyboard") => {
      const current = stateRef.current;
      const list = getViewConversations(current.conversations, current.view, current.currentAgentId);
      const id = neighborId(list, current.activeId, step);
      if (!id || id === current.activeId) return;
      selectConversation(id, origin);
    },
    [selectConversation],
  );

  const scheduleScripted = useCallback((conversation: SupportConversationRecord) => {
    const replies = conversation.scriptedReplies;
    if (conversation.channel !== "chat" || !replies || replies.length === 0) return;
    const entry = scriptedRef.current[conversation.id] ?? { index: 0, timers: [] };
    scriptedRef.current[conversation.id] = entry;
    entry.timers.forEach((timer) => window.clearTimeout(timer));
    entry.timers = [];
    const reply = replies[entry.index];
    if (reply === undefined) return;
    const customer = findCustomer(stateRef.current.customers, conversation.customerId);
    const firstName = customer ? firstNameOf(customer.name) : conversation.customerId;
    const seenTimer = window.setTimeout(() => {
      dispatch({ type: "markSeen", conversationId: conversation.id, firstName });
    }, 1200);
    const replyTimer = window.setTimeout(() => {
      entry.index += 1;
      entry.timers = [];
      dispatch({
        type: "receiveCustomer",
        conversationId: conversation.id,
        text: reply,
        time: nowTime(),
        announcement: supportLabels.live.received(firstName),
      });
    }, 3000);
    entry.timers = [seenTimer, replyTimer];
  }, []);

  const sendReply = useCallback(
    (closeAfter?: boolean) => {
      const current = stateRef.current;
      const active = findConversation(current.conversations, current.activeId);
      const text = current.draft.trim();
      if (!active || !text || active.status === "closed") return;
      const isReply = current.mode === "reply";
      const closing = isReply && Boolean(closeAfter);
      cancelTimers(active.id);
      dispatch({ type: "send", text, time: nowTime(), closeAfter: closing });
      dispatch({ type: "clearTyping", conversationId: active.id });
      if (isReply) callbacksRef.current.onSend?.(text);
      if (closing) callbacksRef.current.onResolve?.(true);
      if (isReply && !closing) scheduleScripted(active);
    },
    [cancelTimers, scheduleScripted],
  );

  const actions = useMemo<SupportActions>(
    () => ({
      selectConversation,
      setView: (view) => {
        cancelTimers();
        dispatch({ type: "clearTyping" });
        dispatch({ type: "setView", view });
      },
      stepConversation: (step) => stepWith(step, "keyboard"),
      nextConversation: () => stepWith(1, "pointer"),
      setMode: (mode) => dispatch({ type: "setMode", mode }),
      openComposer: (mode) => {
        const current = stateRef.current;
        const active = findConversation(current.conversations, current.activeId);
        if (!active || active.status === "closed") return;
        dispatch({ type: "setMode", mode });
        focusComposer();
      },
      setDraft: (draft) => dispatch({ type: "setDraft", draft }),
      addFiles: (files) => {
        const items = Array.from(files).map(fileToDraftAttachment);
        if (items.length > 0) dispatch({ type: "addAttachments", items });
      },
      addArticle: (article: HelpArticle) => {
        if (!stateRef.current.attachments.some((item) => item.id === article.id)) {
          dispatch({
            type: "addAttachments",
            items: [{ kind: "article", id: article.id, title: article.title, meta: article.meta }],
          });
        }
        focusComposer();
      },
      removeAttachment: (id) => dispatch({ type: "removeAttachment", id }),
      setSavedOpen: (open, viaSlash) => dispatch({ type: "setSavedOpen", open, viaSlash }),
      applySavedReply: (text: string, mode: SavedReplyMode) => {
        const current = stateRef.current;
        let draft = text;
        if (mode === "slash") {
          const match = /\/([^\s/]*)$/.exec(current.draft);
          if (match) draft = `${current.draft.slice(0, match.index)}${text}`;
        }
        dispatch({ type: "setDraft", draft });
        dispatch({ type: "setSavedOpen", open: false });
        focusComposer();
      },
      sendReply,
      togglePriority: () => dispatch({ type: "togglePriority" }),
      toggleClose: () => {
        const current = stateRef.current;
        const active = findConversation(current.conversations, current.activeId);
        if (!active) return;
        const reopening = active.status === "closed";
        if (!reopening) {
          cancelTimers(active.id);
          dispatch({ type: "clearTyping", conversationId: active.id });
        }
        dispatch({ type: "toggleClose", time: nowTime() });
        callbacksRef.current.onResolve?.(!reopening);
      },
      assignAgent: (agentId) => dispatch({ type: "assign", agentId, time: nowTime() }),
      snoozeUntil: (label, until) => {
        const activeId = stateRef.current.activeId;
        if (activeId) {
          cancelTimers(activeId);
          dispatch({ type: "clearTyping", conversationId: activeId });
        }
        dispatch({ type: "snooze", label, until, time: nowTime() });
      },
      unsnooze: () => dispatch({ type: "unsnooze", time: nowTime() }),
      setMenu: (menu, open) => dispatch({ type: "setMenu", menu, open }),
      setPanelOpen: (open) => dispatch({ type: "togglePanel", open }),
      toggleSidebar: () => dispatch({ type: "toggleSidebar" }),
      setDrawer: (open) => dispatch({ type: "setDrawer", open }),
      setAway: (away) => dispatch({ type: "setAway", away }),
      setShortcutsOpen: (open) => dispatch({ type: "setShortcutsOpen", open }),
      setProfileTab: (tab) => dispatch({ type: "setProfileTab", tab }),
      setActivityFilter: (filter) => dispatch({ type: "setActivityFilter", filter }),
      resyncCalendar: (customerId) => dispatch({ type: "resync", customerId, time: nowTime() }),
      toggleIssueLink: (customerId) => dispatch({ type: "toggleIssueLink", customerId }),
      updateNote: (customerId, note) => dispatch({ type: "updateNote", customerId, note }),
      openLightbox: (lightbox) => dispatch({ type: "openLightbox", lightbox }),
      closeLightbox: () => dispatch({ type: "closeLightbox" }),
      announce: (text) => dispatch({ type: "announce", text }),
      focusComposer,
    }),
    [cancelTimers, focusComposer, scheduleScripted, selectConversation, sendReply, stepWith],
  );

  return useMemo<SupportContextValue>(
    () => ({ state, dispatch, actions, rootRef, portalRef, textareaRef }),
    [state, actions],
  );
}
