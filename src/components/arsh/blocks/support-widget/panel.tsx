import type { FormEvent, RefObject } from "react";
import { motion } from "motion/react";
import { TEAM, type SupportWidgetLabels } from "./data";
import { Glyph } from "./glyphs";
import { Avatar, IconButton, accentBg, cn, fieldBorder, mutedText } from "./parts";
import { ChatView, type ChatMessage } from "./chat";
import { motionTokens, pickTransition } from "./motion";

export type SupportView = "home" | "article" | "chat";

export function PanelHeader({
  view,
  title,
  labels,
  reduced,
  onBack,
  onClose,
}: {
  view: SupportView;
  title: string | null;
  labels: SupportWidgetLabels;
  reduced: boolean | null;
  onBack: () => void;
  onClose: () => void;
}) {
  const spring = pickTransition(reduced, motionTokens.spring.gentle);
  return (
    <header className="flex h-[60px] shrink-0 items-center border-b border-border px-3">
      <motion.span
        animate={{ width: view === "home" ? 0 : 40, opacity: view === "home" ? 0 : 1 }}
        transition={spring}
        className="overflow-hidden"
      >
        <IconButton
          label={view === "chat" ? labels.backToHelp : labels.backToArticles}
          onClick={onBack}
          disabled={view === "home"}
        >
          <Glyph name="chevronStart" size={18} />
        </IconButton>
      </motion.span>
      <motion.span
        animate={{ width: view === "chat" ? 40 : 0, opacity: view === "chat" ? 1 : 0 }}
        transition={spring}
        className="flex items-center overflow-hidden"
      >
        <Avatar person={TEAM[0]!} size={36} online />
      </motion.span>
      <div className="min-w-0 flex-1 ps-2">
        {view === "chat" ? (
          <span className="flex flex-col">
            <strong className="truncate font-medium">
              <bdi dir="ltr">Ava Mitchell</bdi>
            </strong>
            <span className={cn("truncate text-xs leading-[17.4px]", mutedText)}>
              <bdi dir="ltr">{labels.repliesIn}</bdi>
            </span>
          </span>
        ) : (
          <strong className="block truncate font-medium">
            <bdi dir="ltr">{title}</bdi>
          </strong>
        )}
      </div>
      <IconButton label={labels.closeHelp} onClick={onClose}>
        <Glyph name="chevronDown" size={18} />
      </IconButton>
    </header>
  );
}

export function DockSheet({
  view,
  labels,
  reduced,
  messages,
  typing,
  usedSuggestions,
  draft,
  setDraft,
  composerRef,
  onSuggestion,
  onSubmit,
  onTalk,
}: {
  view: SupportView;
  labels: SupportWidgetLabels;
  reduced: boolean | null;
  messages: ChatMessage[];
  typing: boolean;
  usedSuggestions: string[];
  draft: string;
  setDraft: (v: string) => void;
  composerRef: RefObject<HTMLInputElement | null>;
  onSuggestion: (text: string) => void;
  onSubmit: (e: FormEvent) => void;
  onTalk: () => void;
}) {
  const chat = view === "chat";
  return (
    <motion.div
      animate={{ height: chat ? 538 : 76 }}
      transition={pickTransition(reduced, motionTokens.spring.gentle)}
      className={cn(
        "absolute inset-x-0 bottom-0 flex flex-col overflow-hidden bg-surface",
        chat ? "border-t border-transparent" : "border-t border-border",
      )}
    >
      {chat ? (
        <ChatView
          labels={labels}
          messages={messages}
          typing={typing}
          usedSuggestions={usedSuggestions}
          reduced={reduced}
          onSuggestion={onSuggestion}
        />
      ) : null}
      <div className="relative h-[76px] shrink-0 p-[14px]">
        <form
          onSubmit={onSubmit}
          aria-hidden={!chat}
          className={cn(
            "absolute inset-[14px] flex items-center gap-2 rounded-[10px] border bg-surface ps-4 pe-[5px] transition-opacity duration-200 dark:bg-background",
            fieldBorder,
            chat ? "opacity-100" : "pointer-events-none opacity-0",
          )}
        >
          <label htmlFor="support-widget-message" className="sr-only">
            {labels.messagePlaceholder}
          </label>
          <input
            id="support-widget-message"
            ref={composerRef}
            type="text"
            value={draft}
            tabIndex={chat ? 0 : -1}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={labels.messagePlaceholder}
            className={cn(
              "min-w-0 flex-1 bg-transparent outline-none",
              "placeholder:text-[color-mix(in_oklab,var(--text-secondary)_55%,var(--text-muted))]",
            )}
          />
          <button
            type="submit"
            aria-label={labels.sendMessage}
            disabled={!chat}
            tabIndex={chat ? 0 : -1}
            className={cn(
              "flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-[6px] text-white transition-opacity focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
              accentBg,
              draft.trim() ? "opacity-100" : "opacity-[0.52]",
            )}
          >
            <Glyph name="arrowUp" size={16} />
          </button>
        </form>
        <button
          type="button"
          aria-label={labels.talkToUs}
          disabled={chat}
          tabIndex={chat ? -1 : 0}
          onClick={onTalk}
          className={cn(
            "absolute inset-[14px] flex cursor-pointer items-center justify-center gap-2 rounded-[10px] border border-accent font-medium text-white transition-opacity duration-200 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent dark:border-[oklch(from_var(--accent)_calc(l+0.05)_c_h)]",
            accentBg,
            chat ? "pointer-events-none opacity-0" : "opacity-100",
          )}
        >
          <span className="flex" aria-hidden="true">
            {TEAM.map((person, i) => (
              <span key={person.name} className={i ? "-ms-2" : ""}>
                <Avatar person={person} size={28} ring />
              </span>
            ))}
          </span>
          <bdi dir="ltr">{labels.talkToUs}</bdi>
          <span className="text-xs leading-[17.4px] font-normal">
            <bdi dir="ltr">{labels.talkMeta}</bdi>
          </span>
        </button>
      </div>
    </motion.div>
  );
}
