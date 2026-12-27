"use client";

import { useEffect, useRef } from "react";
import type { SupportContextValue } from "./provider";

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (target.isContentEditable) return true;
  return target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.tagName === "SELECT";
}

function hasOpenOverlay(): boolean {
  return document.querySelector('[role="menu"][data-state="open"], [role="dialog"][data-state="open"]') !== null;
}

/** Global keyboard shortcuts that work when focus is not in a field, menu or dialog. */
export function useSupportShortcuts(controller: SupportContextValue): void {
  const { actions, state } = controller;
  const stateRef = useRef(state);
  stateRef.current = state;

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.defaultPrevented || event.isComposing) return;
      const current = stateRef.current;
      if (event.key === "Escape" && current.drawerOpen) {
        actions.setDrawer(false);
        return;
      }
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      if (isEditableTarget(event.target) || hasOpenOverlay()) return;
      if (current.drawerOpen) return;

      const active = current.conversations.find((item) => item.id === current.activeId) ?? null;
      switch (event.key.length === 1 ? event.key.toLowerCase() : event.key) {
        case "j":
          event.preventDefault();
          actions.stepConversation(1);
          break;
        case "k":
          event.preventDefault();
          actions.stepConversation(-1);
          break;
        case "r":
          event.preventDefault();
          actions.openComposer("reply");
          break;
        case "n":
          event.preventDefault();
          actions.openComposer("note");
          break;
        case "e":
          if (!active) return;
          event.preventDefault();
          actions.toggleClose();
          break;
        case "s":
          if (!active || active.status !== "open") return;
          event.preventDefault();
          actions.setMenu("snooze", true);
          break;
        case "a":
          if (!active) return;
          event.preventDefault();
          actions.setMenu("assign", true);
          break;
        case "?":
          event.preventDefault();
          actions.setShortcutsOpen(true);
          break;
        default:
          break;
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [actions]);
}
