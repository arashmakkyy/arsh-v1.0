import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check, MessageSquare, ThumbsDown, ThumbsUp } from "lucide-react";
import type { HelpModel } from "../state";
import { fill } from "../labels";
import { focusRing, scrollArea } from "../classes";
import { motionTokens, pickTransition } from "../motion";
import { Avatar, EmptyState } from "../ui/bits";
import { Button } from "../ui/button";
import { Segmented } from "../ui/segmented";

type Filter = "open" | "resolved" | "all";

export function FeedbackInbox({ model }: { model: HelpModel }) {
  const { labels } = model;
  const reduced = useReducedMotion();
  const [filter, setFilter] = useState<Filter>("open");
  const open = model.feedback.filter((f) => !f.resolved);
  const resolved = model.feedback.filter((f) => f.resolved);
  const items = filter === "open" ? open : filter === "resolved" ? resolved : model.feedback;

  const byArticle = open.reduce<{ articleId: string; count: number }[]>((acc, item) => {
    const row = acc.find((r) => r.articleId === item.articleId);
    if (row) row.count += 1;
    else acc.push({ articleId: item.articleId, count: 1 });
    return acc;
  }, []);

  return (
    <div className={`${scrollArea} flex-1`}>
      <div className="flex items-start gap-8 px-4 pb-16 min-[600px]:px-[29px]">
        <div className="min-w-0 flex-1">
          <div>
            <Segmented<Filter>
              label={labels.feedback}
              value={filter}
              onChange={setFilter}
              options={[
                { value: "open", label: labels.open, count: open.length },
                { value: "resolved", label: labels.resolved, count: resolved.length },
                { value: "all", label: labels.all, count: model.feedback.length },
              ]}
            />
          </div>

          {items.length === 0 ? (
            <EmptyState title={labels.noFeedback} />
          ) : (
            <ul className="mt-9 border-t border-border-subtle">
              <AnimatePresence initial={false}>
                {items.map((item) => {
                  const article = model.articles.find((a) => a.id === item.articleId);
                  return (
                    <motion.li
                      key={item.id}
                      layout={!reduced}
                      exit={{ opacity: 0, height: 0 }}
                      transition={pickTransition(reduced, motionTokens.spring.smooth)}
                      className="overflow-hidden border-b border-border-subtle"
                    >
                      <div className="flex gap-3 py-[18px]">
                        <Avatar name={item.name} src={item.avatar} size="size-7" />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm leading-[19px]">
                            <span className="font-medium text-foreground">{item.name}</span>
                            {item.company ? <span className="text-secondary"> {item.company}</span> : null}
                            <span className="text-muted"> · {item.date}</span>
                          </p>
                          <p className="mt-0.5 text-sm leading-[20px] text-foreground">{item.comment}</p>
                          {item.reply ? (
                            <p className="mt-2 rounded-[10px] bg-surface-muted px-3 py-2 text-sm text-secondary">{item.reply}</p>
                          ) : null}
                          <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
                            <span className={`inline-flex items-center gap-1.5 font-medium ${item.helpful ? "text-tone-green" : "text-danger"}`}>
                              {item.helpful ? <ThumbsUp className="size-3.5" aria-hidden /> : <ThumbsDown className="size-3.5" aria-hidden />}
                              {item.helpful ? labels.helpful : labels.notHelpful}
                            </span>
                            {article ? (
                              <button
                                type="button"
                                onClick={() => { model.setPage("articles"); model.openArticle(article); }}
                                className={`inline-flex items-center gap-1.5 rounded-[6px] text-secondary transition-colors hover:text-foreground ${focusRing}`}
                              >
                                <MessageSquare className="size-3.5 text-muted" aria-hidden />
                                {article.title}
                              </button>
                            ) : null}
                            {item.resolved ? (
                              <span className="inline-flex items-center gap-1 text-muted">
                                <Check className="size-3.5" aria-hidden /> {labels.resolved}
                              </span>
                            ) : null}
                          </p>
                        </div>
                        {!item.resolved ? (
                          <Button variant="secondary" onClick={() => model.resolveFeedback(item.id)}>
                            <Check className="size-4 text-secondary" aria-hidden />
                            {labels.resolve}
                          </Button>
                        ) : null}
                      </div>
                    </motion.li>
                  );
                })}
              </AnimatePresence>
            </ul>
          )}
        </div>

        <aside className="mt-[68px] hidden w-[300px] shrink-0 rounded-[12px] border border-border-subtle px-2 pb-2 pt-3.5 min-[1080px]:block" aria-label={labels.openByArticle}>
          <h3 className="px-2 text-sm font-medium leading-[14px] text-foreground">{labels.openByArticle}</h3>
          <ul className="mt-2">
            {byArticle.map((row) => {
              const article = model.articles.find((a) => a.id === row.articleId);
              if (!article) return null;
              const pct = article.votes ? Math.round(((article.helpfulVotes ?? 0) / article.votes) * 100) : 0;
              return (
                <li key={row.articleId}>
                  <button
                    type="button"
                    onClick={() => { model.setPage("articles"); model.openArticle(article); }}
                    className={`flex h-[53px] w-full items-center gap-3 rounded-[14px] p-2 text-start transition-colors hover:bg-surface-muted ${focusRing}`}
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium leading-[19px] text-foreground">{article.title}</span>
                      <span className="block text-xs leading-[17px] text-muted">{fill(labels.helpfulPct, { count: pct })}</span>
                    </span>
                    <span className="shrink-0 text-sm tabular-nums text-secondary">{row.count}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </aside>
      </div>
    </div>
  );
}
