"use client";

import { useEffect, useRef, useState, type ChangeEvent, type KeyboardEvent } from "react";
import { Clock, Paperclip } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "../cn";
import { firstNameOf } from "../format";
import { supportLabels } from "../labels";
import { useSupportLayout } from "../layout";
import { motionTokens, pickTransition } from "../motion";
import { useSupport } from "../provider";
import { findConversation, findCustomer } from "../selectors";
import type { SupportComposerMode } from "../store";
import type { SupportConversationRecord } from "../types";
import { Button } from "../ui/button";
import { Segmented } from "../ui/segmented";
import { AttachmentChips } from "./attachment-chips";
import { ClosedNotice } from "./closed-notice";
import { ComposerBar } from "./composer-bar";
import { filterSavedReplies, slashQueryOf } from "./saved-replies-menu";

const L = supportLabels;

/** Listen for file drags anywhere on the page and report when a drop target overlay should show. */
function useFileDrop(enabled: boolean, onFiles: (files: FileList) => void): boolean {
  const [dragging, setDragging] = useState(false);
  const depthRef = useRef(0);
  const onFilesRef = useRef(onFiles);
  onFilesRef.current = onFiles;

  useEffect(() => {
    if (!enabled) {
      depthRef.current = 0;
      setDragging(false);
      return;
    }
    const hasFiles = (event: globalThis.DragEvent) =>
      Array.from(event.dataTransfer?.types ?? []).includes("Files");
    const onEnter = (event: globalThis.DragEvent) => {
      if (!hasFiles(event)) return;
      depthRef.current += 1;
      setDragging(true);
    };
    const onOver = (event: globalThis.DragEvent) => {
      if (!hasFiles(event)) return;
      event.preventDefault();
    };
    const onLeave = (event: globalThis.DragEvent) => {
      if (!hasFiles(event)) return;
      depthRef.current = Math.max(0, depthRef.current - 1);
      if (depthRef.current === 0) setDragging(false);
    };
    const onDrop = (event: globalThis.DragEvent) => {
      if (!hasFiles(event)) return;
      event.preventDefault();
      depthRef.current = 0;
      setDragging(false);
      const files = event.dataTransfer?.files;
      if (files && files.length > 0) onFilesRef.current(files);
    };
    window.addEventListener("dragenter", onEnter);
    window.addEventListener("dragover", onOver);
    window.addEventListener("dragleave", onLeave);
    window.addEventListener("drop", onDrop);
    return () => {
      window.removeEventListener("dragenter", onEnter);
      window.removeEventListener("dragover", onOver);
      window.removeEventListener("dragleave", onLeave);
      window.removeEventListener("drop", onDrop);
    };
  }, [enabled]);

  return dragging;
}

function ComposerCard({
  active,
  firstName,
  dragging,
}: {
  active: SupportConversationRecord;
  firstName: string;
  dragging: boolean;
}) {
  const { state, actions, textareaRef } = useSupport();
  const { tiny } = useSupportLayout();
  const noteMode = state.mode === "note";
  const snoozed = active.status === "snoozed";
  const slash = state.savedOpen && state.savedSlash;

  useEffect(() => {
    const field = textareaRef.current;
    if (!field) return;
    field.style.height = "auto";
    field.style.height = `${Math.min(168, Math.max(54, field.scrollHeight))}px`;
  }, [state.draft, state.mode, active.id, textareaRef]);

  function handleChange(event: ChangeEvent<HTMLTextAreaElement>) {
    const next = event.target.value;
    actions.setDraft(next);
    if (noteMode) return;
    if (slashQueryOf(next) !== null) actions.setSavedOpen(true, true);
    else if (state.savedSlash) actions.setSavedOpen(false);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.nativeEvent.isComposing) return;
    if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
      event.preventDefault();
      if (state.draft.trim()) actions.sendReply(event.shiftKey);
      return;
    }
    if (!slash) return;
    if (event.key === "Enter" && !event.shiftKey) {
      const first = filterSavedReplies(slashQueryOf(state.draft) ?? "")[0];
      if (!first) return;
      event.preventDefault();
      actions.applySavedReply(first.detail, "slash");
      return;
    }
    if (event.key === "ArrowDown") {
      event.preventDefault();
      document
        .getElementById("saved-replies-menu")
        ?.querySelector<HTMLElement>('[role^="menuitem"]')
        ?.focus();
    }
  }

  return (
    <div
      onDragOver={(event) => {
        if (dragging) event.preventDefault();
      }}
      onDrop={(event) => event.preventDefault()}
      className={cn(
        "relative rounded-panel border border-border transition-colors focus-within:border-accent",
        noteMode ? "bg-surface-muted" : "bg-surface-raised",
      )}
    >
      {snoozed ? (
        <div className="flex items-center gap-1.5 border-b border-border-subtle py-1 pe-1.5 ps-3.5 text-[12.5px] leading-5 text-secondary">
          <Clock size={14} strokeWidth={1.7} aria-hidden="true" className="flex-none text-muted" />
          <span className="min-w-0 flex-1">{L.composer.snoozedUntil(active.snoozedUntil ?? "")}</span>
          <Button
            variant="ghost"
            size="sm"
            onClick={actions.unsnooze}
            className="h-7 rounded-lg px-2.5 text-xs font-normal"
          >
            {L.composer.unsnooze}
          </Button>
        </div>
      ) : null}
      <div className="flex min-w-0 items-center gap-2.5 p-2 pb-0">
        <Segmented<SupportComposerMode>
          options={[
            { value: "reply", label: L.composer.reply },
            { value: "note", label: L.composer.note },
          ]}
          value={state.mode}
          onChange={actions.setMode}
          ariaLabel={L.composer.modeLabel}
          layoutId="composer-mode"
          size="sm"
          className="flex-none"
        />
      </div>
      <textarea
        ref={textareaRef}
        rows={1}
        value={state.draft}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        placeholder={noteMode ? L.composer.notePlaceholder : L.composer.replyPlaceholder(firstName)}
        aria-label={noteMode ? L.composer.noteLabel : L.composer.replyTo(firstName)}
        className={cn(
          "block max-h-[168px] min-h-[54px] w-full resize-none overflow-y-auto border-0 bg-transparent px-3.5 pb-1 pt-2.5 leading-[1.5] tracking-[-0.01em] text-foreground outline-none placeholder:text-muted [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
          tiny ? "text-md" : "text-sm",
        )}
      />
      <AttachmentChips />
      <ComposerBar />
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute -inset-px z-[2] flex items-center justify-center gap-2 rounded-[inherit] border-[1.5px] border-dashed border-border-strong bg-[color-mix(in_oklab,var(--surface-raised)_94%,transparent)] text-sm font-medium text-foreground transition-opacity duration-150",
          dragging ? "opacity-100" : "opacity-0",
        )}
      >
        <Paperclip size={16} strokeWidth={1.8} aria-hidden="true" className="flex-none" />
        {noteMode ? L.composer.dropNote : L.composer.dropReply}
      </div>
    </div>
  );
}

/** Composer slot: reply/note card while open, snoozed banner, or closed notice. */
export function Composer() {
  const { state, actions } = useSupport();
  const { narrow, tiny } = useSupportLayout();
  const reduced = useReducedMotion();
  const active = findConversation(state.conversations, state.activeId);
  const customer = active ? findCustomer(state.customers, active.customerId) : null;
  const closed = !active || active.status === "closed";
  const mountedRef = useRef(false);
  const dragging = useFileDrop(Boolean(active) && !closed, (files) => actions.addFiles(files));

  useEffect(() => {
    mountedRef.current = true;
  }, []);

  if (!active) return null;

  const firstName = customer ? firstNameOf(customer.name) : active.customerId;
  const fade = mountedRef.current && !reduced ? { opacity: 0 } : false;
  const fadeTransition = pickTransition(
    reduced,
    { duration: motionTokens.duration.standard, ease: motionTokens.ease.enter },
    motionTokens.reduced.instant,
  );

  return (
    <div
      className={cn(
        "mx-auto w-[min(100%,848px)] flex-none px-10 pb-6 pt-1",
        narrow && "px-4",
        tiny && "px-2",
      )}
    >
      <motion.div key={closed ? "closed" : "composer"} initial={fade} animate={{ opacity: 1 }} transition={fadeTransition}>
        {closed ? (
          <ClosedNotice firstName={firstName} />
        ) : (
          <ComposerCard active={active} firstName={firstName} dragging={dragging} />
        )}
      </motion.div>
    </div>
  );
}
