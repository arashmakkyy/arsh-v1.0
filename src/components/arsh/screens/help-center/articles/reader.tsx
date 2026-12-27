import { useEffect, useRef } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ArrowLeft, Clock, Eye, Link2, PencilLine } from "lucide-react";
import type { HelpModel } from "../state";
import { fill } from "../labels";
import { iconButton, scrollArea } from "../classes";
import { motionTokens, pickTransition } from "../motion";
import { Button } from "../ui/button";
import { Avatar, StatusPill } from "../ui/bits";
import { Tip } from "../ui/menus";
import { CollectionPicker } from "./collection-picker";
import { ReaderEditor } from "./reader-editor";
import { useDirection } from "../use-direction";

export function Reader({ model }: { model: HelpModel }) {
  const { labels } = model;
  const article = model.selected;
  const reduced = useReducedMotion();
  const dir = useDirection();
  const titleRef = useRef<HTMLHeadingElement>(null);
  const articleId = article?.id;
  useEffect(() => {
    titleRef.current?.focus({ preventScroll: true });
  }, [articleId]);
  if (!article) return null;
  const published = article.status === "published";

  const copyLink = async () => {
    const url = `${(model.props.siteUrl ?? "https://help.fernway.app/articles").replace(/\/$/, "")}/${article.id}`;
    try {
      await navigator.clipboard.writeText(url);
      model.showToast(labels.linkCopied);
    } catch {
      model.showToast(labels.linkCopyFailed);
    }
  };

  const back = () => {
    model.setReaderOpen(false);
    model.setPanelOpen(false);
    model.setEditing(false);
  };

  return (
    <motion.article
      key={article.id}
      initial={{ opacity: 0, x: reduced ? 0 : dir === "rtl" ? -18 : 18 }}
      animate={{ opacity: 1, x: 0 }}
      transition={pickTransition(reduced, { duration: 0.2, ease: motionTokens.ease.enter })}
      className="absolute inset-0 z-30 flex min-h-0 flex-col bg-surface min-[700px]:static min-[700px]:flex-1"
      aria-label={article.title}
    >
      <div className="flex shrink-0 flex-wrap items-center gap-2 px-4 pb-4 pt-1 min-[600px]:pe-[32px] min-[600px]:ps-[25px]">
        <Tip label={labels.backToArticles}>
          <button type="button" aria-label={labels.backToArticles} onClick={back} className={iconButton}>
            <ArrowLeft className={`size-4 ${dir === "rtl" ? "rotate-180" : ""}`} aria-hidden />
          </button>
        </Tip>
        <CollectionPicker model={model} article={article} />
        <StatusPill status={article.status ?? "published"} labels={labels} />
        <span className="me-auto" />
        <Tip label={labels.copyLink}>
          <button type="button" aria-label={labels.copyLink} onClick={copyLink} className={iconButton}>
            <Link2 className="size-4" aria-hidden />
          </button>
        </Tip>
        <Button
          variant={model.editing ? "accentSoft" : "secondary"}
          aria-label={model.editing ? labels.doneEditing : labels.edit}
          aria-pressed={model.editing}
          onClick={() => {
            if (model.editing) model.props.onArticleChange?.(article);
            model.setEditing(!model.editing);
          }}
        >
          <PencilLine className="size-4" aria-hidden />
          <span className="hidden min-[600px]:inline">{model.editing ? labels.doneEditing : labels.edit}</span>
        </Button>
        <Button
          variant="secondary"
          aria-label={labels.preview}
          onClick={() => {
            model.setSiteArticleId(article.id);
            model.setPage("site");
            model.setPanelOpen(false);
          }}
        >
          <Eye className="size-4" aria-hidden />
          <span className="hidden min-[600px]:inline">{labels.preview}</span>
        </Button>
        <Button
          variant={published ? "secondary" : "primary"}
          className="min-w-[92px]"
          onClick={() => model.togglePublish(article)}
        >
          {published ? labels.unpublish : labels.publish}
        </Button>
      </div>

      <div id="help-reader-scroll" className={`${scrollArea} flex-1 border-t border-border-subtle`}>
        <div className="mx-auto w-full max-w-[680px] px-5 pb-16 pt-[45px]">
          {model.editing ? (
            <ReaderEditor model={model} article={article} />
          ) : (
            <>
              <h2 ref={titleRef} tabIndex={-1} className="text-2xl font-medium leading-[26px] tracking-[-0.01em] text-foreground outline-none">
                {article.title}
              </h2>
              <div className="mt-3.5 flex items-center gap-1.5 text-sm text-muted">
                <Avatar name={article.author ?? model.viewer.name} size="size-5" />
                <span className="text-secondary">{article.author ?? model.viewer.name}</span>
                <span className="inline-flex items-center gap-1">
                  · {fill(labels.updated, { date: article.updated })} ·
                  <Clock className="size-3.5" aria-hidden />
                  {fill(labels.minRead, { count: article.readingMinutes })}
                </span>
              </div>
              {article.summary ? <p className="mt-4 text-sm leading-[20px] text-secondary">{article.summary}</p> : null}
              {article.sections.map((section, index) => (
                <section key={index} className="mt-[30px]">
                  <h3
                    id={`help-section-${article.id}-${index}`}
                    tabIndex={-1}
                    className="scroll-mt-6 text-base font-medium leading-[17px] text-foreground outline-none"
                  >
                    {section.heading}
                  </h3>
                  {section.body.split(/\n\s*\n/).filter(Boolean).map((paragraph, p) => (
                    <p key={p} className="mt-2 text-sm leading-[20px] text-foreground/75">{paragraph}</p>
                  ))}
                  {section.steps && section.steps.length > 0 ? (
                    <ol className="mt-2 space-y-[9px]">
                      {section.steps.map((step, s) => (
                        <li key={s} className="relative ps-[22px] text-sm leading-[20px] text-foreground">
                          <span aria-hidden className="absolute start-0 top-0 tabular-nums text-accent-strong dark:text-accent">
                            {s + 1}
                          </span>
                          {step}
                        </li>
                      ))}
                    </ol>
                  ) : null}
                </section>
              ))}
            </>
          )}
        </div>
      </div>
    </motion.article>
  );
}
