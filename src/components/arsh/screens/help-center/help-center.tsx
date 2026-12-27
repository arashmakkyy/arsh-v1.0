import { useEffect, useRef, useState } from "react";
import * as Tooltip from "@radix-ui/react-tooltip";
import { Link2, Menu as MenuIcon, PanelRight, Plus } from "lucide-react";
import type { HelpCenterProps } from "./types";
import { useHelpCenter } from "./state";
import { iconButton } from "./classes";
import { Sidebar } from "./shell/sidebar";
import { ArticleList } from "./articles/article-list";
import { Reader } from "./articles/reader";
import { ArticlePanel } from "./articles/panel";
import { HelpSite } from "./site/help-site";
import { SearchInsights } from "./insights/search-insights";
import { FeedbackInbox } from "./feedback/feedback-inbox";
import { Button } from "./ui/button";
import { Toast } from "./ui/toast";
import { LayerProvider, Tip } from "./ui/menus";
import { useDirection } from "./use-direction";

export function HelpCenter(props: HelpCenterProps) {
  const model = useHelpCenter(props);
  const { labels } = model;
  const dir = useDirection();
  const [layer, setLayer] = useState<HTMLElement | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const typing = target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable);
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        model.setPage("articles");
        model.setReaderOpen(false);
        model.setPanelOpen(false);
        window.setTimeout(() => document.getElementById("help-article-search")?.focus(), 60);
      } else if (event.key === "/" && !typing && model.page === "articles" && !model.readerOpen) {
        event.preventDefault();
        document.getElementById("help-article-search")?.focus();
      } else if (event.key === "Escape") {
        if (model.navOpen) model.setNavOpen(false);
        else if (model.panelOpen && window.innerWidth < 1080) model.setPanelOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [model]);

  const pageTitle =
    model.page === "articles"
      ? labels.articles
      : model.page === "site"
        ? labels.helpSite
        : model.page === "insights"
          ? labels.searchInsights
          : labels.feedback;

  const copySiteLink = async () => {
    try {
      await navigator.clipboard.writeText(model.props.siteUrl ?? "https://help.fernway.app/articles");
      model.showToast(labels.linkCopied);
    } catch {
      model.showToast(labels.linkCopyFailed);
    }
  };

  const togglePanel = () => {
    if (!model.readerOpen) {
      const article = model.selected ?? model.articles[0];
      if (article) model.openArticle(article);
      model.setPanelOpen(true);
    } else {
      model.setPanelOpen(!model.panelOpen);
    }
  };

  return (
    <Tooltip.Provider delayDuration={300}>
      <LayerProvider value={layer}>
        <div
          ref={rootRef}
          className={`relative flex h-full min-h-0 w-full bg-surface font-sans text-sm leading-[1.45] tracking-[-0.005em] text-foreground antialiased ${props.className ?? ""}`}
        >
          <Sidebar model={model} />
          {model.navOpen ? (
            <button
              type="button"
              aria-label={labels.closeNavigation}
              onClick={() => model.setNavOpen(false)}
              className="fixed inset-0 z-40 bg-foreground/25 min-[900px]:hidden"
            />
          ) : null}

          <main className="relative flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-surface">
            {!props.hideHeader ? (
              <header className="flex h-[89px] shrink-0 items-start gap-2 px-4 pt-[33px] max-[899px]:h-auto max-[899px]:pb-3 max-[899px]:pt-4 min-[600px]:px-[33px]">
                <button
                  type="button"
                  aria-label={labels.openNavigation}
                  onClick={() => model.setNavOpen(true)}
                  className={`${iconButton} min-[900px]:hidden`}
                >
                  <MenuIcon className="size-5" aria-hidden />
                </button>
                <h1 className="truncate pt-[3px] text-xl font-semibold leading-[26px] tracking-[-0.01em] text-foreground">{pageTitle}</h1>
                <span className="ms-auto flex items-center gap-2">
                  {props.headerSlot}
                  {model.page === "site" ? (
                    <Button variant="ghost" onClick={copySiteLink}>
                      <Link2 className="size-4" aria-hidden />
                      {labels.copyLink}
                    </Button>
                  ) : model.page === "articles" ? (
                    <Button variant="primary" onClick={() => model.createArticle()}>
                      <Plus className="size-4" aria-hidden />
                      {labels.newArticle}
                    </Button>
                  ) : null}
                  {model.page === "articles" ? (
                    <Tip label={model.panelOpen ? labels.closePanel : labels.openPanel}>
                      <button
                        type="button"
                        aria-label={model.panelOpen ? labels.closePanel : labels.openPanel}
                        aria-pressed={model.panelOpen}
                        onClick={togglePanel}
                        className={`${iconButton} ${model.panelOpen ? "bg-accent/10 text-foreground" : ""}`}
                      >
                        <PanelRight className={`size-4 ${dir === "rtl" ? "-scale-x-100" : ""}`} aria-hidden />
                      </button>
                    </Tip>
                  ) : null}
                </span>
              </header>
            ) : null}

            <div className="relative flex min-h-0 flex-1">
              {model.page === "articles" ? (
                <>
                  <div
                    className={`relative flex min-h-0 min-w-0 flex-1 flex-col ${model.readerOpen ? "min-[700px]:hidden" : ""}`}
                  >
                    <ArticleList model={model} />
                  </div>
                  {model.readerOpen && model.selected ? <Reader model={model} /> : null}
                  {model.panelOpen && model.readerOpen && model.selected ? (
                    <>
                      <button
                        type="button"
                        aria-label={labels.closePanel}
                        onClick={() => model.setPanelOpen(false)}
                        className="fixed inset-0 z-40 bg-foreground/25 min-[1080px]:hidden"
                      />
                      <ArticlePanel model={model} />
                    </>
                  ) : null}
                </>
              ) : model.page === "site" ? (
                <HelpSite model={model} />
              ) : model.page === "insights" ? (
                <SearchInsights model={model} />
              ) : (
                <FeedbackInbox model={model} />
              )}
            </div>

            <Toast toast={model.toast} dismissLabel={labels.dismiss} onDismiss={() => model.setToast(null)} />
            <p aria-live="polite" className="sr-only">{model.announcement}</p>
            <div ref={setLayer} />
          </main>
        </div>
      </LayerProvider>
    </Tooltip.Provider>
  );
}
