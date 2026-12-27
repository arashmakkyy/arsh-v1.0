import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import type { HelpModel } from "../state";
import type { HelpArticle } from "../types";
import { fill } from "../labels";
import { scrollArea } from "../classes";

export function Highlight({ text, query }: { text: string; query: string }) {
  const word = query.trim().split(/\s+/)[0]?.toLowerCase();
  if (!word) return <>{text}</>;
  const index = text.toLowerCase().indexOf(word);
  if (index < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, index)}
      <mark className="rounded-sm bg-accent/10 px-0.5 font-semibold text-accent-strong dark:text-accent">
        {text.slice(index, index + word.length)}
      </mark>
      {text.slice(index + word.length)}
    </>
  );
}

export function SiteSearch({ model, onOpen }: { model: HelpModel; onOpen: (article: HelpArticle) => void }) {
  const { labels } = model;
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const published = useMemo(
    () => model.articles.filter((a) => (a.status ?? "published") === "published"),
    [model.articles],
  );
  const results = useMemo(
    () => (query.trim() ? model.searchFn(query.trim(), published).slice(0, 7) : []),
    [query, published, model],
  );

  const choose = (article: HelpArticle) => {
    setOpen(false);
    setQuery("");
    onOpen(article);
  };

  return (
    <div className="relative mx-auto w-full max-w-[580px]">
      <label className="flex h-11 items-center gap-2.5 rounded-[12px] border border-border-subtle bg-surface px-4 shadow-resting focus-within:ring-2 focus-within:ring-accent/40">
        <Search className="size-[18px] shrink-0 text-muted" aria-hidden />
        <input
          role="combobox"
          aria-expanded={open && results.length > 0}
          aria-controls="help-site-results"
          aria-activedescendant={open && results[active] ? `help-site-option-${results[active].id}` : undefined}
          aria-label={labels.searchHelp}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
            setActive(0);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => window.setTimeout(() => setOpen(false), 120)}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(results.length - 1, a + 1)); }
            else if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(0, a - 1)); }
            else if (e.key === "Enter" && results[active]) { e.preventDefault(); choose(results[active]); }
            else if (e.key === "Escape") { setQuery(""); setOpen(false); }
          }}
          placeholder={labels.searchHelp}
          className="min-w-0 flex-1 bg-transparent text-base text-foreground outline-none placeholder:text-muted"
        />
      </label>
      <p aria-live="polite" className="sr-only">
        {query.trim() ? fill(labels.resultsCount, { count: results.length }) : ""}
      </p>
      {open && query.trim() ? (
        <div className="absolute inset-x-0 top-full z-40 mt-2 overflow-hidden rounded-[12px] border border-border bg-surface-raised shadow-floating">
          {results.length === 0 ? (
            <p className="px-4 py-5 text-sm text-secondary">{labels.noArticles}</p>
          ) : (
            <ul id="help-site-results" role="listbox" aria-label={labels.searchHelp} className={`${scrollArea} max-h-80 p-1.5`}>
              {results.map((article, index) => (
                <li
                  key={article.id}
                  id={`help-site-option-${article.id}`}
                  role="option"
                  aria-selected={index === active}
                  onMouseEnter={() => setActive(index)}
                  onMouseDown={(e) => { e.preventDefault(); choose(article); }}
                  className={`flex cursor-pointer items-center gap-3 rounded-[8px] px-3 py-2.5 ${index === active ? "bg-surface-muted" : ""}`}
                >
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-foreground">
                      <Highlight text={article.title} query={query} />
                    </span>
                    <span className="block truncate text-xs text-muted">
                      {model.categories.find((c) => c.id === article.categoryId)?.name}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : null}
    </div>
  );
}
