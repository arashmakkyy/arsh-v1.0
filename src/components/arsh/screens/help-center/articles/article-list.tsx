import { useRef, useState } from "react";
import { ArrowUpDown, ChevronDown, Plus, Search, X } from "lucide-react";
import type { HelpModel, SortKey, StatusFilter } from "../state";
import type { HelpArticle } from "../types";
import { fill } from "../labels";
import { focusRing, scrollArea } from "../classes";
import { Segmented } from "../ui/segmented";
import { EmptyState } from "../ui/bits";
import { CategoryIcon } from "../ui/category";
import { Menu } from "../ui/menus";
import { ArticleRow } from "./article-row";
import { useDirection } from "../use-direction";

export function ArticleList({ model }: { model: HelpModel }) {
  const { labels } = model;
  const dir = useDirection();
  const [dragId, setDragId] = useState<string | null>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const flat = Boolean(model.query.trim()) || model.sort !== "site";
  const visible = model.visibleArticles;

  const focusRow = (id: string) => {
    listRef.current?.querySelector<HTMLElement>(`[data-article-id="${id}"]`)?.focus();
  };

  const moveSelection = (delta: number) => {
    if (visible.length === 0) return;
    const index = visible.findIndex((a) => a.id === model.selectedId);
    const next = visible[Math.min(visible.length - 1, Math.max(0, index + delta))] ?? visible[0];
    if (next) {
      model.setSelectedId(next.id);
      focusRow(next.id);
    }
  };

  const reorderBy = (article: HelpArticle, delta: number) => {
    const siblings = model.articles.filter((a) => a.categoryId === article.categoryId);
    const index = siblings.findIndex((a) => a.id === article.id);
    const target = index + delta;
    if (target < 0 || target >= siblings.length) return;
    const ids = siblings.map((a) => a.id);
    const [moved] = ids.splice(index, 1);
    if (moved) ids.splice(target, 0, moved);
    model.reorder(article.categoryId, ids, article.title);
  };

  const dragOver = (target: HelpArticle) => {
    if (!dragId || dragId === target.id) return;
    const dragged = model.articles.find((a) => a.id === dragId);
    if (!dragged || dragged.categoryId !== target.categoryId) return;
    const siblings = model.articles.filter((a) => a.categoryId === target.categoryId);
    const ids = siblings.map((a) => a.id).filter((id) => id !== dragId);
    ids.splice(ids.indexOf(target.id), 0, dragId);
    model.reorder(target.categoryId, ids);
  };

  const sortLabels: Record<SortKey, string> = {
    site: labels.sortSiteOrder,
    updated: labels.sortUpdated,
    views: labels.sortViews,
    title: labels.sortTitle,
  };

  const row = (article: HelpArticle) => (
    <ArticleRow
      key={article.id}
      article={article}
      categoryName={
        model.query.trim()
          ? model.categories.find((c) => c.id === article.categoryId)?.name
          : undefined
      }
      labels={labels}
      selected={model.selectedId === article.id}
      draggable={!flat}
      dragging={dragId === article.id}
      onSelect={() => model.setSelectedId(article.id)}
      onOpen={() => model.openArticle(article)}
      onDragStart={() => setDragId(article.id)}
      onDragOver={() => dragOver(article)}
      onDragEnd={() => setDragId(null)}
    />
  );

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex shrink-0 flex-wrap items-center gap-2 px-4 pb-1 min-[600px]:flex-nowrap min-[600px]:pe-[32px] min-[600px]:ps-[36px]">
        <Segmented<StatusFilter>
          label={labels.articles}
          className="order-3 max-w-full min-[600px]:order-1"
          value={model.statusFilter}
          onChange={model.setStatusFilter}
          options={[
            { value: "all", label: labels.all, count: model.articles.length },
            { value: "published", label: labels.published, count: model.articles.filter((a) => (a.status ?? "published") === "published").length },
            { value: "draft", label: labels.drafts, count: model.articles.filter((a) => a.status === "draft").length },
            { value: "review", label: labels.inReview, count: model.articles.filter((a) => a.status === "review").length },
          ]}
        />
        <label className="order-1 flex h-8 min-w-0 flex-1 min-[600px]:order-3 min-[600px]:flex-none items-center gap-2 rounded-[14px] border border-border-subtle bg-surface px-3 text-sm text-muted focus-within:ring-2 focus-within:ring-accent/40 min-[600px]:ms-auto min-[600px]:w-[185px]">
          <Search className="size-4 shrink-0" aria-hidden />
          <input
            id="help-article-search"
            value={model.query}
            onChange={(e) => model.setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") model.setQuery("");
              if (e.key === "ArrowDown") {
                e.preventDefault();
                const first = visible[0];
                if (first) { model.setSelectedId(first.id); focusRow(first.id); }
              }
            }}
            placeholder={labels.searchArticles}
            aria-label={labels.searchArticles}
            className="min-w-0 flex-1 bg-transparent text-foreground outline-none placeholder:text-muted"
          />
          {model.query ? (
            <button type="button" aria-label={labels.clearSearch} onClick={() => model.setQuery("")} className="shrink-0 rounded-pill p-0.5 hover:bg-surface-muted">
              <X className="size-3.5" aria-hidden />
            </button>
          ) : (
            <kbd className="inline-flex size-[18px] shrink-0 items-center justify-center rounded-pill border border-border text-[11px] text-muted">/</kbd>
          )}
        </label>
        <span className="order-2 min-[600px]:order-4">
          <Menu
            trigger={
              <button type="button" aria-label={labels.sortBy} className={`inline-flex h-8 min-w-0 min-[600px]:w-[150px] items-center gap-2 rounded-[14px] border border-border-subtle bg-surface px-3 text-sm text-foreground hover:bg-surface-muted ${focusRing}`}>
                <ArrowUpDown className="size-4 text-secondary" aria-hidden />
                <span className="truncate">{fill(labels.sortPrefix, { label: sortLabels[model.sort] })}</span>
                <ChevronDown className="ms-auto size-3.5 shrink-0 text-muted" aria-hidden />
              </button>
            }
            entries={(Object.keys(sortLabels) as SortKey[]).map((key) => ({
              label: sortLabels[key],
              checked: model.sort === key,
              onSelect: () => model.setSort(key),
            }))}
          />
        </span>
      </div>

      <div
        ref={listRef}
        className={`${scrollArea} flex-1 px-4 pb-10 pt-[14px] min-[600px]:px-6`}
        onKeyDown={(event) => {
          const selected = visible.find((a) => a.id === model.selectedId);
          if (event.altKey && (event.key === "ArrowDown" || event.key === "ArrowUp") && selected) {
            event.preventDefault();
            reorderBy(selected, event.key === "ArrowDown" ? 1 : -1);
            focusRow(selected.id);
          } else if (event.key === "ArrowDown") { event.preventDefault(); moveSelection(1); }
          else if (event.key === "ArrowUp") { event.preventDefault(); moveSelection(-1); }
          else if (event.key === "Home") { event.preventDefault(); const f = visible[0]; if (f) { model.setSelectedId(f.id); focusRow(f.id); } }
          else if (event.key === "End") { event.preventDefault(); const l = visible[visible.length - 1]; if (l) { model.setSelectedId(l.id); focusRow(l.id); } }
          else if ((event.key === "Enter" || event.key === (dir === "rtl" ? "ArrowLeft" : "ArrowRight")) && selected) {
            event.preventDefault();
            model.openArticle(selected);
          }
        }}
      >
        <div className="mx-auto w-full max-w-[824px]">
          {model.reviewQueue ? (
            <p className="flex flex-wrap items-center gap-2 px-2 pb-3 text-sm text-secondary">
              {labels.reviewQueueHint}
              <button type="button" onClick={() => model.setReviewQueue(false)} className={`rounded-[6px] font-medium text-accent-strong hover:underline dark:text-accent ${focusRing}`}>
                {labels.exitReviewQueue}
              </button>
            </p>
          ) : null}
          {model.query.trim() ? (
            <p aria-live="polite" className="px-2 pb-2 text-xs text-muted">
              {fill(labels.resultsCount, { count: visible.length })}
            </p>
          ) : null}
          {visible.length === 0 ? (
            <EmptyState title={labels.noArticles} hint={labels.noArticlesHint} />
          ) : flat ? (
            <div role="listbox" aria-label={labels.articles} className="">{visible.map(row)}</div>
          ) : (
            model.categories
              .map((category) => ({ category, items: visible.filter((a) => a.categoryId === category.id) }))
              .filter((group) => group.items.length > 0)
              .map((group) => (
                <section key={group.category.id}>
                  <h3 className="group flex h-10 items-center gap-2 px-3 pb-2 pt-4 text-xs font-medium leading-[13px] text-secondary">
                    <CategoryIcon category={group.category} size="size-4" />
                    {group.category.name}
                    <span className="tabular-nums text-muted">{group.items.length}</span>
                    <button
                      type="button"
                      aria-label={`${labels.newArticle}: ${group.category.name}`}
                      onClick={() => model.createArticle(undefined, group.category.id)}
                      className={`ms-auto inline-flex size-6 items-center justify-center rounded-[6px] text-muted opacity-0 transition-opacity hover:bg-surface-muted hover:text-foreground focus-visible:opacity-100 group-hover:opacity-100 ${focusRing}`}
                    >
                      <Plus className="size-4" aria-hidden />
                    </button>
                  </h3>
                  <div role="listbox" aria-label={group.category.name}>
                    {group.items.map(row)}
                  </div>
                </section>
              ))
          )}
        </div>
      </div>
    </div>
  );
}
