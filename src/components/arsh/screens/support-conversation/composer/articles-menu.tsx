"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { BookOpen } from "lucide-react";
import { cn } from "../cn";
import { SEED_HELP_ARTICLES, type HelpArticle } from "../data-replies";
import { supportLabels } from "../labels";
import { useSupport } from "../provider";
import { Button } from "../ui/button";
import { MenuPopover, MenuSearchField, PICKER_ITEM_CLASS, PICKER_SCROLL_CLASS } from "../ui/popover";

const L = supportLabels;

/** Case-insensitive filter over help-center article titles and metadata. */
export function filterArticles(query: string): HelpArticle[] {
  const needle = query.trim().toLowerCase();
  if (!needle) return SEED_HELP_ARTICLES;
  return SEED_HELP_ARTICLES.filter(
    (article) => article.title.toLowerCase().includes(needle) || article.meta.toLowerCase().includes(needle),
  );
}

/** Help-center article picker that stages an article chip on the composer. */
export function ArticlesMenu({ showLabel }: { showLabel: boolean }) {
  const { actions } = useSupport();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const selectedRef = useRef(false);
  const items = filterArticles(search);

  useEffect(() => {
    if (open) {
      setSearch("");
      selectedRef.current = false;
    }
  }, [open]);

  function pick(article: HelpArticle) {
    selectedRef.current = true;
    setOpen(false);
    actions.addArticle(article);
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
      id="articles-menu"
      open={open}
      onOpenChange={setOpen}
      label={L.pickers.articleMenu}
      align="start"
      side="top"
      sideOffset={8}
      contentClassName="w-[340px] max-w-[calc(100vw-24px)]"
      onCloseAutoFocus={(event) => {
        if (!selectedRef.current) return;
        event.preventDefault();
        actions.focusComposer();
      }}
      trigger={
        <Button
          variant="ghost"
          size="sm"
          aria-label={showLabel ? undefined : L.composer.article}
          className={cn(
            "gap-1.5 font-normal text-secondary",
            showLabel ? "px-2.5" : "h-8 w-11 min-w-11 px-0",
            open && "bg-foreground/5 text-foreground",
          )}
        >
          <BookOpen size={16} strokeWidth={1.7} aria-hidden="true" className="flex-none" />
          {showLabel ? <span>{L.composer.article}</span> : null}
        </Button>
      }
    >
      <div onKeyDown={handleSearchKeyDown}>
        <MenuSearchField value={search} onChange={setSearch} placeholder={L.pickers.searchArticles} autoFocus />
      </div>
      <div className={PICKER_SCROLL_CLASS}>
        {items.length === 0 ? (
          <p className="px-2.5 py-3 text-xs leading-4 text-muted">{L.pickers.noArticles}</p>
        ) : (
          items.map((article, index) => (
            <button
              key={article.id}
              type="button"
              role="menuitem"
              onClick={() => pick(article)}
              className={cn(PICKER_ITEM_CLASS, index === 0 && "bg-foreground/5")}
            >
              <span className="row-span-2 mt-0.5 inline-flex flex-none items-center justify-center text-secondary">
                <BookOpen size={14} strokeWidth={1.7} aria-hidden="true" />
              </span>
              <span className="col-start-2 min-w-0 text-sm font-medium leading-5 text-foreground">
                {article.title}
              </span>
              <span className="col-start-2 min-w-0 truncate text-xs leading-[1.45] text-muted">{article.meta}</span>
            </button>
          ))
        )}
      </div>
    </MenuPopover>
  );
}
