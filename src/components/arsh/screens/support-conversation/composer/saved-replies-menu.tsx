"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { MessageCircleMore, Zap } from "lucide-react";
import { cn } from "../cn";
import { SEED_SAVED_REPLIES, type SavedReply } from "../data-replies";
import { supportLabels } from "../labels";
import { useSupport } from "../provider";
import { Button } from "../ui/button";
import { MenuPopover, MenuSearchField, PICKER_ITEM_CLASS, PICKER_SCROLL_CLASS } from "../ui/popover";

const L = supportLabels;
const SLASH_PATTERN = /(?:^|\s)\/([^\s/]*)$/;

/** Query typed after a leading slash in the composer, or null when the draft is not a slash command. */
export function slashQueryOf(draft: string): string | null {
  const match = SLASH_PATTERN.exec(draft);
  return match ? (match[1] ?? "") : null;
}

/** Case-insensitive filter over reply titles and bodies. */
export function filterSavedReplies(query: string): SavedReply[] {
  const needle = query.trim().toLowerCase();
  if (!needle) return SEED_SAVED_REPLIES;
  return SEED_SAVED_REPLIES.filter(
    (reply) => reply.title.toLowerCase().includes(needle) || reply.detail.toLowerCase().includes(needle),
  );
}

/** Saved replies picker anchored to the composer toolbar or opened by a slash command. */
export function SavedRepliesMenu({ showLabel }: { showLabel: boolean }) {
  const { state, actions } = useSupport();
  const [search, setSearch] = useState("");
  const selectedRef = useRef(false);
  const slash = state.savedOpen && state.savedSlash;
  const query = slash ? (slashQueryOf(state.draft) ?? "") : search;
  const items = filterSavedReplies(query);

  useEffect(() => {
    if (state.savedOpen) {
      setSearch("");
      selectedRef.current = false;
    }
  }, [state.savedOpen]);

  function pick(reply: SavedReply) {
    selectedRef.current = true;
    actions.applySavedReply(reply.detail, slash ? "slash" : "replace");
  }

  function handleSearchKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== "Enter" || event.nativeEvent.isComposing) return;
    const first = items[0];
    if (!first) return;
    event.preventDefault();
    pick(first);
  }

  return (
    <MenuPopover
      id="saved-replies-menu"
      open={state.savedOpen}
      onOpenChange={(open) => actions.setSavedOpen(open, false)}
      label={L.pickers.savedMenu}
      align="start"
      side="top"
      sideOffset={8}
      contentClassName="w-[340px] max-w-[calc(100vw-24px)]"
      onOpenAutoFocus={(event) => {
        if (slash) event.preventDefault();
      }}
      onCloseAutoFocus={(event) => {
        if (slash || selectedRef.current) {
          event.preventDefault();
          actions.focusComposer();
        }
      }}
      trigger={
        <Button
          variant="ghost"
          size="sm"
          aria-label={showLabel ? undefined : L.composer.savedReplies}
          className={cn(
            "gap-1.5 font-normal text-secondary",
            showLabel ? "px-2.5" : "h-8 w-11 min-w-11 px-0",
            state.savedOpen && "bg-foreground/5 text-foreground",
          )}
        >
          <Zap size={16} strokeWidth={1.7} aria-hidden="true" className="flex-none" />
          {showLabel ? <span>{L.composer.savedReplies}</span> : null}
        </Button>
      }
    >
      {slash ? null : (
        <div onKeyDown={handleSearchKeyDown}>
          <MenuSearchField value={search} onChange={setSearch} placeholder={L.pickers.searchSaved} autoFocus />
        </div>
      )}
      <div className={PICKER_SCROLL_CLASS}>
        {items.length === 0 ? (
          <p className="px-2.5 py-3 text-xs leading-4 text-muted">{L.pickers.noSaved}</p>
        ) : (
          items.map((reply, index) => (
            <button
              key={reply.id}
              type="button"
              role="menuitem"
              onClick={() => pick(reply)}
              className={cn(PICKER_ITEM_CLASS, index === 0 && "bg-foreground/5")}
            >
              <span className="row-span-2 mt-0.5 inline-flex flex-none items-center justify-center text-secondary">
                <MessageCircleMore size={14} strokeWidth={1.7} aria-hidden="true" />
              </span>
              <span className="col-start-2 min-w-0 truncate text-sm font-medium leading-5 text-foreground">
                {reply.title}
              </span>
              <span className="col-start-2 line-clamp-2 min-w-0 text-xs leading-[1.45] text-muted">
                {reply.detail}
              </span>
            </button>
          ))
        )}
      </div>
    </MenuPopover>
  );
}
