import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check, ChevronRight, ThumbsDown, ThumbsUp } from "lucide-react";
import type { HelpModel } from "../state";
import type { HelpVisibility } from "../types";
import { fill } from "../labels";
import { focusRing, scrollArea, sectionHeading } from "../classes";
import { motionTokens, pickTransition } from "../motion";
import { Avatar, Counter } from "../ui/bits";
import { Segmented } from "../ui/segmented";
import { CollectionPicker } from "./collection-picker";
import { useDirection } from "../use-direction";

const SPARK = [38, 52, 44, 60, 48, 70, 55, 66, 50, 74, 58, 82, 64, 100];

export function ArticlePanel({ model }: { model: HelpModel }) {
  const { labels } = model;
  const article = model.selected;
  const reduced = useReducedMotion();
  const dir = useDirection();
  const [activeSection, setActiveSection] = useState(0);

  useEffect(() => {
    if (!article || !model.panelOpen) return;
    const root = document.getElementById("help-reader-scroll");
    const headings = article.sections
      .map((_, i) => document.getElementById(`help-section-${article.id}-${i}`))
      .filter((el): el is HTMLElement => Boolean(el));
    if (!root || headings.length === 0) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const index = headings.indexOf(entry.target as HTMLElement);
            if (index >= 0) setActiveSection(index);
          }
        }
      },
      { root, rootMargin: "-10% 0px -70% 0px" },
    );
    headings.forEach((h) => observer.observe(h));
    return () => observer.disconnect();
  }, [article, model.panelOpen]);

  if (!article) return null;
  const votes = article.votes ?? 0;
  const helpfulVotes = article.helpfulVotes ?? 0;
  const helpfulPct = votes ? Math.round((helpfulVotes / votes) * 100) : 0;
  const landingCount = article.searchesLanding ?? 0;
  const comments = model.feedback.filter((f) => f.articleId === article.id && !f.resolved);

  return (
    <AnimatePresence>
      {model.panelOpen ? (
        <motion.aside
          key="panel"
          initial={{ opacity: 0, x: reduced ? 0 : dir === "rtl" ? -28 : 28 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: reduced ? 0 : dir === "rtl" ? -20 : 20 }}
          transition={pickTransition(reduced, motionTokens.spring.gentle)}
          aria-label={labels.articleInsights}
          className="fixed inset-y-0 end-0 z-50 flex w-[min(320px,92vw)] shrink-0 flex-col border-s border-border-subtle bg-surface shadow-floating min-[1080px]:static min-[1080px]:z-auto min-[1080px]:w-[300px] min-[1080px]:shadow-none"
        >
          <div className={`${scrollArea} flex-1`}>
            <section className="px-2.5 pb-4 pt-5">
              <h3 className={`${sectionHeading} px-2`}>{labels.onThisPage}</h3>
              <nav aria-label={labels.onThisPage} className="mt-2.5">
                <ul className="space-y-px">
                  {article.sections.map((section, index) => (
                    <li key={index}>
                      <button
                        type="button"
                        aria-current={activeSection === index ? "true" : undefined}
                        onClick={() => {
                          const el = document.getElementById(`help-section-${article.id}-${index}`);
                          el?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
                          el?.focus({ preventScroll: true });
                          setActiveSection(index);
                        }}
                        className={`block h-7 w-full truncate rounded-[14px] px-2 text-start text-sm leading-7 transition-colors ${focusRing} ${
                          activeSection === index
                            ? "bg-foreground/[0.07] text-foreground"
                            : "text-secondary hover:bg-surface-muted hover:text-foreground"
                        }`}
                      >
                        {section.heading}
                      </button>
                    </li>
                  ))}
                </ul>
              </nav>
            </section>

            <section className="border-t border-border-subtle px-[18px] pb-5 pt-4">
              <h3 className={sectionHeading}>{labels.last30Days}</h3>
              <div className="mt-3 grid grid-cols-2 gap-x-4">
                <div>
                  <p className="text-xs text-muted">{labels.views30d}</p>
                  <p className="mt-0.5 text-2xl font-medium leading-[28px] text-foreground">
                    <Counter value={article.views ?? 0} />
                  </p>
                  <div className="mt-2 flex h-6 items-end gap-[3px]" aria-hidden>
                    {SPARK.map((height, i) => (
                      <motion.span
                        key={i}
                        initial={false}
                        animate={{ height: `${height}%` }}
                        transition={pickTransition(reduced, motionTokens.spring.smooth)}
                        className={`w-[5px] rounded-[2px] ${i === SPARK.length - 1 ? "bg-accent" : "bg-border-strong/50"}`}
                      />
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-xs text-muted">{labels.helpful}</p>
                  <p className="mt-0.5 text-2xl font-medium leading-[28px] text-foreground">
                    <Counter value={helpfulPct} suffix="%" />
                  </p>
                  <div className="mt-3.5 flex h-[3px] overflow-hidden rounded-pill bg-danger/40" aria-hidden>
                    <motion.span
                      initial={false}
                      animate={{ width: `${helpfulPct}%` }}
                      transition={pickTransition(reduced, motionTokens.spring.smooth)}
                      className="h-full rounded-pill bg-tone-green"
                    />
                  </div>
                  <p className="mt-2.5 flex items-center gap-3 text-xs tabular-nums text-secondary">
                    <span className="inline-flex items-center gap-1">
                      <ThumbsUp className="size-3.5 text-muted" aria-hidden /> {helpfulVotes}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <ThumbsDown className="size-3.5 text-muted" aria-hidden /> {Math.max(0, votes - helpfulVotes)}
                    </span>
                  </p>
                </div>
              </div>
            </section>

            <section className="border-t border-border-subtle px-[18px] pb-5 pt-4">
              <h3 className={sectionHeading}>{labels.searchesThatLandHere}</h3>
              <p className="mt-2.5 flex items-baseline gap-2 text-sm text-secondary">
                <span className="min-w-0 flex-1 truncate">“{article.landingQuery ?? article.title.toLowerCase()}”</span>
                <span className="tabular-nums"><Counter value={landingCount} /></span>
              </p>
            </section>

            <section className="border-t border-border-subtle px-[18px] pb-5 pt-4">
              <h3 className={sectionHeading}>{labels.details}</h3>
              <dl className="mt-1 text-sm">
                <div className="flex min-h-9 items-center gap-2">
                  <dt className="w-[76px] shrink-0 text-secondary">{labels.collection}</dt>
                  <dd className="min-w-0 flex-1">
                    <CollectionPicker model={model} article={article} />
                  </dd>
                </div>
                <div className="flex min-h-9 items-center gap-2">
                  <dt className="w-[76px] shrink-0 text-secondary">{labels.visibleTo}</dt>
                  <dd>
                    <Segmented<HelpVisibility>
                      label={labels.visibility}
                      className="h-7 [&_button]:h-[22px] [&_button]:px-2"
                      value={article.visibility ?? "public"}
                      onChange={(visibility) => model.updateArticle({ ...article, visibility })}
                      options={[
                        { value: "public", label: labels.publicVisibility },
                        { value: "internal", label: labels.internalVisibility },
                      ]}
                    />
                  </dd>
                </div>
                <div className="flex min-h-9 items-center gap-2">
                  <dt className="w-[76px] shrink-0 text-secondary">{labels.owner}</dt>
                  <dd className="flex items-center gap-2 text-foreground">
                    <Avatar name={article.author ?? model.viewer.name} size="size-5" />
                    {article.author ?? model.viewer.name}
                  </dd>
                </div>
                <div className="flex min-h-9 items-center gap-2">
                  <dt className="w-[76px] shrink-0 text-secondary">{labels.reviewDate}</dt>
                  <dd className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <span className="font-medium text-foreground">{article.reviewed ?? labels.justNow}</span>
                    {article.reviewDue ? (
                      <button
                        type="button"
                        onClick={() => {
                          model.updateArticle({ ...article, reviewDue: false, reviewedThisQuarter: true, reviewed: labels.justNow, status: article.status === "review" ? "published" : article.status });
                          model.showToast(fill(labels.reviewed, { date: labels.justNow }));
                        }}
                        className={`inline-flex h-8 items-center rounded-[13px] px-3 text-secondary transition-colors hover:bg-surface-muted hover:text-foreground ${focusRing}`}
                      >
                        {labels.markReviewed}
                      </button>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-secondary">
                        <Check className="size-3.5 text-muted" aria-hidden /> {labels.thisQuarter}
                      </span>
                    )}
                  </dd>
                </div>
              </dl>
            </section>

            <section className="border-t border-border-subtle px-[18px] pb-6 pt-4">
              <h3 className={sectionHeading}>
                {labels.comments} <span className="ms-1 text-muted">{comments.length}</span>
              </h3>
              {comments.length === 0 ? (
                <p className="mt-3 text-sm text-secondary">{labels.noComments}</p>
              ) : (
                <ul className="mt-3 space-y-5">
                  {comments.map((comment) => (
                    <li key={comment.id}>
                      <div className="flex items-center gap-2">
                        <Avatar name={comment.name} src={comment.avatar} size="size-5" />
                        <span className="min-w-0 flex-1 truncate text-sm font-medium text-foreground">{comment.name}</span>
                        <span className="shrink-0 text-xs tabular-nums text-muted">{comment.date}</span>
                      </div>
                      <p className="mt-1.5 text-sm leading-[20px] text-secondary">{comment.comment}</p>
                      {comment.reply ? (
                        <p className="mt-2 rounded-[10px] bg-surface-muted px-3 py-2 text-sm text-secondary">{comment.reply}</p>
                      ) : null}
                      <button
                        type="button"
                        onClick={() => model.resolveFeedback(comment.id)}
                        className={`mt-1.5 inline-flex h-8 items-center gap-2 rounded-[13px] px-3 text-sm text-secondary transition-colors hover:bg-surface-muted hover:text-foreground ${focusRing}`}
                      >
                        <Check className="size-4" aria-hidden /> {labels.resolve}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              <button
                type="button"
                onClick={() => { model.setPage("feedback"); model.setPanelOpen(false); }}
                className={`mt-2 inline-flex h-8 items-center gap-1.5 rounded-[13px] px-3 text-sm text-foreground transition-colors hover:bg-surface-muted ${focusRing}`}
              >
                {labels.allFeedback}
                <ChevronRight className={`size-3.5 text-muted ${dir === "rtl" ? "rotate-180" : ""}`} aria-hidden />
              </button>
            </section>
          </div>
        </motion.aside>
      ) : null}
    </AnimatePresence>
  );
}
