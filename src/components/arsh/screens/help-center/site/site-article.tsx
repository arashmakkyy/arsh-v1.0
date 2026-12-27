import { useState } from "react";
import { ArrowLeft, CheckCircle2, LifeBuoy, ThumbsDown, ThumbsUp } from "lucide-react";
import type { HelpModel } from "../state";
import { fill } from "../labels";
import { slugId } from "../format";
import { focusRing, scrollArea } from "../classes";
import { Avatar } from "../ui/bits";
import { Button } from "../ui/button";
import { CategoryIcon } from "../ui/category";
import { useDirection } from "../use-direction";

export function SiteArticle({ model }: { model: HelpModel }) {
  const { labels } = model;
  const dir = useDirection();
  const [vote, setVote] = useState<boolean | null>(null);
  const [comment, setComment] = useState("");
  const [sent, setSent] = useState(false);
  const [contactSent, setContactSent] = useState(false);
  const article = model.siteArticle;
  if (!article) return null;
  const category = model.categories.find((c) => c.id === article.categoryId);
  return (
    <div className={`${scrollArea} flex-1`}>
      <div className="mx-auto flex w-full max-w-[880px] gap-10 px-5 pb-16 pt-6 min-[600px]:px-8">
        <article className="min-w-0 flex-1">
          <button
            type="button"
            onClick={() => model.setSiteArticleId(null)}
            className={`mb-5 inline-flex h-8 items-center gap-1.5 rounded-[8px] px-2 text-sm font-medium text-secondary hover:bg-surface-muted hover:text-foreground ${focusRing}`}
          >
            <ArrowLeft className={`size-4 ${dir === "rtl" ? "rotate-180" : ""}`} aria-hidden />
            {labels.backToHelpSite}
          </button>
          <div className="flex items-center gap-2 text-sm text-secondary">
            {category ? <CategoryIcon category={category} size="size-4" /> : null}
            {category?.name}
          </div>
          <h2 className="mt-3 text-2xl font-medium leading-[26px] tracking-[-0.01em] text-foreground">{article.title}</h2>
          {article.summary ? <p className="mt-4 text-sm leading-[20px] text-secondary">{article.summary}</p> : null}
          <div className="mt-3 flex items-center gap-2">
            <Avatar name={article.author ?? model.viewer.name} size="size-5" />
            <span className="text-secondary">{article.author ?? model.viewer.name}</span>
            <span className="text-sm text-muted">· {fill(labels.updated, { date: article.updated })}</span>
          </div>
          {article.sections.map((section, index) => (
            <section key={index} className="mt-[30px]">
              <h3 id={`help-site-section-${index}`} tabIndex={-1} className="scroll-mt-6 text-base font-medium leading-[17px] text-foreground outline-none">
                {section.heading}
              </h3>
              {section.body.split(/\n\s*\n/).filter(Boolean).map((paragraph, p) => (
                <p key={p} className="mt-2 text-sm leading-[20px] text-foreground/75">{paragraph}</p>
              ))}
              {section.steps ? (
                <ol className="mt-2 space-y-[9px]">
                  {section.steps.map((step, s) => (
                    <li key={s} className="relative ps-[22px] text-sm leading-[20px] text-foreground">
                      <span aria-hidden className="absolute start-0 top-0 tabular-nums text-accent-strong dark:text-accent">{s + 1}</span>
                      {step}
                    </li>
                  ))}
                </ol>
              ) : null}
            </section>
          ))}

          <div className="mt-10 rounded-[12px] border border-border-subtle p-5">
            {sent ? (
              <p className="flex items-center gap-2 text-sm font-medium text-foreground" role="status">
                <CheckCircle2 className="size-5 text-tone-green" aria-hidden />
                {labels.thanksFeedback}
              </p>
            ) : (
              <>
                <p className="text-sm font-medium text-foreground">{labels.wasHelpful}</p>
                <div className="mt-3 flex gap-2">
                  <Button variant={vote === true ? "accentSoft" : "secondary"} aria-pressed={vote === true} onClick={() => setVote(true)}>
                    <ThumbsUp className="size-4" aria-hidden /> {labels.yes}
                  </Button>
                  <Button variant={vote === false ? "accentSoft" : "secondary"} aria-pressed={vote === false} onClick={() => setVote(false)}>
                    <ThumbsDown className="size-4" aria-hidden /> {labels.no}
                  </Button>
                </div>
                {vote !== null ? (
                  <div className="mt-3 space-y-2">
                    <textarea
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      placeholder={labels.tellUsMore}
                      aria-label={labels.tellUsMore}
                      rows={2}
                      className="w-full rounded-[10px] border border-border bg-surface px-3 py-2 text-sm text-foreground outline-none placeholder:text-muted focus:ring-2 focus:ring-accent/40"
                    />
                    <Button
                      variant="primary"
                      onClick={() => {
                        void model.props.onFeedback?.(article.id, vote, comment.trim() || undefined);
                        model.setFeedback((prev) => [
                          {
                            id: slugId("feedback"),
                            articleId: article.id,
                            helpful: vote,
                            name: model.viewer.name,
                            date: labels.justNow,
                            comment: comment.trim() || labels.wasHelpful,
                          },
                          ...prev,
                        ]);
                        model.updateArticle(
                          { ...article, votes: (article.votes ?? 0) + 1, helpfulVotes: (article.helpfulVotes ?? 0) + (vote ? 1 : 0) },
                          false,
                        );
                        setSent(true);
                      }}
                    >
                      {labels.sendFeedback}
                    </Button>
                  </div>
                ) : null}
              </>
            )}
            <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-border pt-4">
              <LifeBuoy className="size-5 text-secondary" aria-hidden />
              <span className="flex-1 text-sm text-secondary">{contactSent ? labels.contactSent : labels.contactHint}</span>
              <Button
                disabled={contactSent}
                onClick={() => {
                  void model.props.onContact?.();
                  setContactSent(true);
                }}
              >
                {labels.contactSupport}
              </Button>
            </div>
          </div>
        </article>

        <aside className="sticky top-8 hidden w-[180px] shrink-0 self-start min-[900px]:block" aria-label={labels.onThisPage}>
          <p className="pb-2 text-xs font-medium text-muted">{labels.onThisPage}</p>
          <ul className="space-y-0.5 border-s border-border">
            {article.sections.map((section, index) => (
              <li key={index}>
                <button
                  type="button"
                  onClick={() => {
                    const el = document.getElementById(`help-site-section-${index}`);
                    el?.scrollIntoView({ behavior: "smooth", block: "start" });
                    el?.focus({ preventScroll: true });
                  }}
                  className={`block w-full truncate rounded-[8px] px-3 py-1.5 text-start text-xs text-secondary hover:text-foreground ${focusRing}`}
                >
                  {section.heading}
                </button>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </div>
  );
}
