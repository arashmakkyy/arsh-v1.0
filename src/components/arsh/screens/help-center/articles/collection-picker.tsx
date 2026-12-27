import { useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import type { HelpModel } from "../state";
import type { HelpArticle } from "../types";
import { fill } from "../labels";
import { focusRing } from "../classes";
import { CategoryIcon } from "../ui/category";
import { Pop } from "../ui/menus";

export function CollectionPicker({ model, article }: { model: HelpModel; article: HelpArticle }) {
  const { labels } = model;
  const [open, setOpen] = useState(false);
  const [activeId, setActiveId] = useState(article.categoryId);
  const current = model.categories.find((c) => c.id === article.categoryId);

  const choose = (categoryId: string) => {
    const category = model.categories.find((c) => c.id === categoryId);
    setOpen(false);
    if (categoryId === article.categoryId || !category) return;
    model.updateArticle({ ...article, categoryId });
    model.showToast(fill(labels.movedToCollection, { collection: category.name }));
  };

  return (
    <Pop
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (next) setActiveId(article.categoryId);
      }}
      trigger={
        <button
          type="button"
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-label={`${labels.collection}: ${current?.name ?? ""}`}
          className={`inline-flex h-8 max-w-full items-center gap-[7px] rounded-[14px] pe-2 ps-1.5 text-sm text-secondary transition-colors hover:bg-surface-muted hover:text-foreground ${focusRing}`}
        >
          {current ? <CategoryIcon category={current} size="size-4" /> : null}
          <span className="truncate">{current?.name}</span>
          <ChevronDown className="size-3.5 text-muted" aria-hidden />
        </button>
      }
    >
      <div
        role="listbox"
        aria-label={labels.chooseCollection}
        aria-activedescendant={`help-collection-${activeId}`}
        tabIndex={0}
        className="outline-none"
        onKeyDown={(event) => {
          const index = model.categories.findIndex((c) => c.id === activeId);
          if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            const delta = event.key === "ArrowDown" ? 1 : -1;
            const next = model.categories[(index + delta + model.categories.length) % model.categories.length];
            if (next) setActiveId(next.id);
          } else if (event.key === "Enter") {
            event.preventDefault();
            choose(activeId);
          } else if (event.key === "Escape" || event.key === "Tab") {
            setOpen(false);
          }
        }}
      >
        {model.categories.map((category) => (
          <div
            key={category.id}
            id={`help-collection-${category.id}`}
            role="option"
            aria-selected={category.id === article.categoryId}
            onMouseEnter={() => setActiveId(category.id)}
            onClick={() => choose(category.id)}
            className={`flex cursor-pointer items-center gap-2.5 h-8 rounded-[8px] px-2 text-sm ${activeId === category.id ? "bg-surface-muted" : ""}`}
          >
            <CategoryIcon category={category} size="size-4" />
            <span className="flex-1">{category.name}</span>
            {category.id === article.categoryId ? <Check className="size-4 text-accent-strong dark:text-accent" aria-hidden /> : null}
          </div>
        ))}
      </div>
    </Pop>
  );
}
