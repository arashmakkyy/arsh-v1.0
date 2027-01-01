import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode, type RefObject } from "react";
import { ARTICLES, type SupportArticle, type SupportWidgetLabels } from "./data";
import { Glyph } from "./glyphs";
import { Avatar, IconButton, SecondaryButton, cn, fieldBorder, mutedText, personByName } from "./parts";

// Per-article end padding (and tracking) so each summary truncates at the
// reference break point; Inter Variable glyph widths differ per string, so
// no uniform width fits all five.
const SUMMARY_FIT: Record<string, string> = {
  "export-missing": "pe-[8px]",
  "export-schedule": "pe-0 tracking-[-0.008em]",
  "sso-okta": "pe-0",
  "invite-roles": "pe-[14px]",
  "billing-plan": "pe-[12px]",
};

function Highlight({ text, query }: { text: string; query: string }) {
  const q = query.trim().toLowerCase();
  if (!q) return <>{text}</>;
  const parts: ReactNode[] = [];
  let rest = text;
  let key = 0;
  for (;;) {
    const at = rest.toLowerCase().indexOf(q);
    if (at < 0) {
      parts.push(rest);
      break;
    }
    if (at > 0) parts.push(rest.slice(0, at));
    parts.push(
      <mark
        key={key++}
        className="rounded-[4px] bg-[color-mix(in_oklab,var(--accent)_12%,transparent)] px-px text-inherit"
      >
        {rest.slice(at, at + q.length)}
      </mark>,
    );
    rest = rest.slice(at + q.length);
  }
  return <>{parts}</>;
}

export function HomeView({
  labels,
  query,
  setQuery,
  onOpenArticle,
  onTalk,
  searchRef,
}: {
  labels: SupportWidgetLabels;
  query: string;
  setQuery: (q: string) => void;
  onOpenArticle: (a: SupportArticle) => void;
  onTalk: () => void;
  searchRef: RefObject<HTMLInputElement | null>;
}) {
  const q = query.trim().toLowerCase();
  const results = q
    ? ARTICLES.filter(
        (a) =>
          a.title.toLowerCase().includes(q) ||
          a.summary.toLowerCase().includes(q) ||
          a.category.toLowerCase().includes(q),
      )
    : ARTICLES;
  const listRef = useRef<HTMLUListElement>(null);

  const focusCard = (index: number) => {
    const cards = listRef.current?.querySelectorAll<HTMLButtonElement>("button");
    cards?.[index]?.focus();
  };

  const onSearchKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown" && results.length) {
      e.preventDefault();
      focusCard(0);
    } else if (e.key === "Enter" && results[0]) {
      e.preventDefault();
      onOpenArticle(results[0]);
    }
  };

  const onCardKey = (e: KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (e.key === "ArrowDown" && index < results.length - 1) {
      e.preventDefault();
      focusCard(index + 1);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (index === 0) searchRef.current?.focus();
      else focusCard(index - 1);
    }
  };

  return (
    <div className="px-[18px] pt-[18px] @max-[519px]:px-4">
      <div
        className={cn(
          "flex h-[38px] items-center gap-2 rounded-[14px] border bg-surface px-3 transition-colors focus-within:border-accent dark:bg-background",
          fieldBorder,
        )}
      >
        <label htmlFor="support-widget-search" className="sr-only">
          {labels.searchLabel}
        </label>
        <Glyph name="search" size={18} className={mutedText} />
        <input
          id="support-widget-search"
          ref={searchRef}
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={onSearchKey}
          placeholder={labels.searchPlaceholder}
          className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-[color-mix(in_oklab,var(--text-secondary)_55%,var(--text-muted))] [&::-webkit-search-cancel-button]:hidden"
        />
        <IconButton
          label={labels.clearSearch}
          onClick={() => {
            setQuery("");
            searchRef.current?.focus();
          }}
          className={cn("-me-[7px]", !query && "pointer-events-none opacity-0")}
        >
          <Glyph name="close" size={16} />
        </IconButton>
      </div>
      <p className="mt-[18px] text-xs leading-[17.4px] font-medium text-secondary">
        <bdi dir="ltr">
          {q
            ? results.length
              ? `${results.length} article${results.length === 1 ? "" : "s"}`
              : labels.noMatching
            : labels.popularArticles}
        </bdi>
      </p>
      {results.length ? (
        <ul ref={listRef} aria-label={labels.popularArticles} className="mt-1">
          {results.map((article, i) => (
            <li key={article.id}>
              <button
                type="button"
                onClick={() => onOpenArticle(article)}
                onKeyDown={(e) => onCardKey(e, i)}
                className="flex w-[calc(100%+16px)] -ms-2 cursor-pointer items-center gap-3 rounded-[14px] px-2 py-3 text-start transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-accent"
              >
                <Glyph name={article.icon} size={16} className="text-secondary" />
                <span className="flex min-w-0 flex-1 flex-col gap-[2px]">
                  <strong className="truncate font-medium @max-[519px]:overflow-visible @max-[519px]:whitespace-normal">
                    <bdi dir="ltr">
                      <Highlight text={article.title} query={query} />
                    </bdi>
                  </strong>
                  <span
                    className={cn(
                      "truncate text-xs leading-[17.4px] text-secondary @max-[519px]:hidden",
                      SUMMARY_FIT[article.id] ?? "pe-[9px]",
                    )}
                  >
                    <bdi dir="ltr">
                      <Highlight text={article.summary} query={query} />
                    </bdi>
                  </span>
                </span>
                <Glyph name="chevronEnd" size={16} className={mutedText} />
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-4 flex flex-col items-start gap-3">
          <p className="text-secondary">
            <bdi dir="ltr">{labels.noArticles}</bdi>
          </p>
          <SecondaryButton onClick={onTalk}>{labels.askAva}</SecondaryButton>
        </div>
      )}
    </div>
  );
}

export function ArticleView({
  article,
  labels,
}: {
  article: SupportArticle;
  labels: SupportWidgetLabels;
}) {
  const [feedback, setFeedback] = useState<"yes" | "no" | null>(null);
  useEffect(() => setFeedback(null), [article.id]);
  return (
    <article className="px-[18px] pt-[22px] @max-[519px]:px-4">
      <h3 className="font-[family-name:var(--font-display)] text-[15px] leading-[16.5px] font-medium tracking-[-0.005em]">
        <bdi dir="ltr">{article.title}</bdi>
      </h3>
      <div className="mt-3 flex items-center gap-2 text-xs leading-[17.4px] text-secondary">
        <Avatar person={personByName(article.author)} size={28} />
        <bdi dir="ltr">
          {article.author} · {article.readMinutes} min read
        </bdi>
      </div>
      <p className="mt-[18px] leading-[20.15px]">
        <bdi dir="ltr">{article.intro}</bdi>
      </p>
      <ol className="mt-4 flex flex-col gap-3">
        {article.steps.map((step, i) => (
          <li key={step} className="flex leading-[20.15px]">
            <span aria-hidden="true" className={cn("w-5 shrink-0", mutedText)}>
              {i + 1}
            </span>
            <p>
              <bdi dir="ltr">{step}</bdi>
            </p>
          </li>
        ))}
      </ol>
      <p className="mt-[18px] flex gap-2 border-t border-border pt-4 text-xs leading-[18.6px] text-secondary">
        <Glyph name="info" size={16} className={cn("mt-[1px]", mutedText)} />
        <bdi dir="ltr">{article.note}</bdi>
      </p>
      <div className="mt-4 flex h-8 items-center gap-3 text-secondary">
        {feedback ? (
          <span>
            <bdi dir="ltr">{feedback === "yes" ? labels.helpfulYes : labels.helpfulNo}</bdi>
          </span>
        ) : (
          <>
            <span>
              <bdi dir="ltr">{labels.wasHelpful}</bdi>
            </span>
            <span className="ms-auto flex gap-2">
              <SecondaryButton onClick={() => setFeedback("yes")}>{labels.yes}</SecondaryButton>
              <SecondaryButton onClick={() => setFeedback("no")}>{labels.no}</SecondaryButton>
            </span>
          </>
        )}
      </div>
    </article>
  );
}
