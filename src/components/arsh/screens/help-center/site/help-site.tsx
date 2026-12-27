import { useMemo, useState } from "react";
import { ChevronRight } from "lucide-react";
import type { HelpModel } from "../state";
import { SlackLogo } from "../brand-icons";
import type { HelpArticle } from "../types";
import { fill } from "../labels";
import { focusRing, scrollArea } from "../classes";
import { CategoryIcon } from "../ui/category";
import { Button } from "../ui/button";
import { SiteArticle } from "./site-article";
import { SiteSearch } from "./site-search";
import { useDirection } from "../use-direction";

export function HelpSite({ model }: { model: HelpModel }) {
  const { labels } = model;
  const dir = useDirection();
  const [contactSent, setContactSent] = useState(false);
  const article = model.siteArticle;
  const published = useMemo(
    () => model.articles.filter((a) => (a.status ?? "published") === "published"),
    [model.articles],
  );
  const popular = [...published]
    .sort((a, b) => (a.popular ?? 99) - (b.popular ?? 99) || (b.views ?? 0) - (a.views ?? 0))
    .slice(0, 6);
  const suggestions = model.props.suggestions ?? ["invoice", "single sign-on", "slack"];

  const open = (next: HelpArticle) => {
    model.setSiteArticleId(next.id);
    model.props.onArticleOpen?.(next);
  };

  const contact = () => {
    void model.props.onContact?.();
    setContactSent(true);
    model.showToast(labels.contactSent);
  };

  if (article) return <SiteArticle model={model} />;

  return (
    <div className={`${scrollArea} flex-1`}>
      <div className="mx-auto w-full max-w-[1048px] px-6 pb-16">
        <h2 className="pt-[56px] text-center text-2xl font-normal leading-[26px] tracking-[-0.01em] text-foreground">
          {model.props.heading ?? "How can we help?"}
        </h2>
        <div className="mt-[22px]">
          <SiteSearch model={model} onOpen={open} />
        </div>
        <div className="mt-3.5 flex flex-wrap items-center justify-center gap-1.5">
          <span className="me-1 text-sm text-muted">{labels.popularSearches}</span>
          {suggestions.map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              onClick={() => {
                const hit = model.searchFn(suggestion, published)[0];
                if (hit) open(hit);
              }}
              className={`h-[26px] rounded-pill border border-border-subtle bg-surface px-2.5 text-sm text-secondary transition-colors hover:bg-surface-muted hover:text-foreground ${focusRing}`}
            >
              {suggestion}
            </button>
          ))}
        </div>

        <h3 className="pt-10 text-sm font-medium leading-[14px] text-secondary">{labels.browseTopics}</h3>
        <div className="mt-3 grid grid-cols-1 gap-2.5 min-[600px]:grid-cols-2 min-[900px]:grid-cols-3">
          {model.categories.map((category) => {
            const total = published.filter((a) => a.categoryId === category.id).length;
            const first = published.find((a) => a.categoryId === category.id);
            return (
              <button
                key={category.id}
                type="button"
                disabled={!first}
                onClick={() => first && open(first)}
                className={`flex h-[118px] flex-col rounded-[12px] border border-border-subtle bg-surface px-4 py-3.5 text-start transition hover:border-border hover:shadow-resting ${focusRing} disabled:opacity-50`}
              >
                <span className="flex items-center gap-2 text-sm font-medium text-foreground">
                  <CategoryIcon category={category} size="size-4" />
                  {category.name}
                </span>
                <span className="mt-1 block text-sm leading-[19px] text-secondary">{category.description}</span>
                <span className="mt-auto block text-xs text-muted">
                  {total === 1 ? labels.oneArticle : fill(labels.articlesInCollection, { count: total })}
                </span>
              </button>
            );
          })}
        </div>

        <h3 className="pt-10 text-sm font-medium leading-[14px] text-secondary">{labels.popularArticles}</h3>
        <ul className="mt-3 grid grid-cols-1 gap-x-6 gap-y-1 min-[700px]:grid-cols-2">
          {popular.map((item) => {
            const category = model.categories.find((c) => c.id === item.categoryId);
            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => open(item)}
                  className={`flex h-[61px] w-full items-center gap-3 rounded-[8px] px-3 py-[11px] text-start transition-colors hover:bg-surface-muted ${focusRing}`}
                >
                  {item.id === "connect-slack" ? (
                    <SlackLogo size={16} className="shrink-0" />
                  ) : category ? (
                    <CategoryIcon category={category} size="size-4" />
                  ) : null}
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium leading-[19px] text-foreground">{item.title}</span>
                    <span className="block truncate text-xs leading-[17px] text-muted">{category?.name}</span>
                  </span>
                  <ChevronRight className={`size-3.5 shrink-0 text-muted ${dir === "rtl" ? "rotate-180" : ""}`} aria-hidden />
                </button>
              </li>
            );
          })}
        </ul>

        <div className="mt-10 flex flex-wrap items-center gap-4 border-t border-border-subtle px-3 py-6">
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-foreground">{labels.stillNeedHelp}</p>
            <p className="mt-1 text-sm text-secondary">{contactSent ? labels.contactSent : labels.stillNeedHelpHint}</p>
          </div>
          <Button variant="secondary" disabled={contactSent} onClick={contact}>
            {labels.contactSupport}
          </Button>
        </div>
      </div>
    </div>
  );
}
