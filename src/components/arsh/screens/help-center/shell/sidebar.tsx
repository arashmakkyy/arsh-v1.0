import { useMemo, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  BarChart3, ChevronDown, ChevronRight, ChevronsUpDown, FileText, Globe,
  CalendarClock, FileText as FileIcon, Layers, LogOut, MessageCircle, PanelLeft, Settings, Sprout, UserRound, X,
} from "lucide-react";
import type { HelpModel } from "../state";
import type { HelpPage } from "../types";
import { fill } from "../labels";
import { focusRing, iconButton, scrollArea } from "../classes";
import { motionTokens, pickTransition } from "../motion";
import { Avatar, Counter } from "../ui/bits";
import { CategoryIcon } from "../ui/category";
import { Menu, Tip } from "../ui/menus";
import { useDirection } from "../use-direction";

export function Sidebar({ model }: { model: HelpModel }) {
  const { labels } = model;
  const reduced = useReducedMotion();
  const dir = useDirection();
  const [expanded, setExpanded] = useState<string | null>(null);
  const [collectionsOpen, setCollectionsOpen] = useState(true);
  const collapsed = model.collapsed;

  const nav: { page: HelpPage; label: string; icon: typeof FileText; count?: number }[] = [
    { page: "articles", label: labels.articles, icon: FileText, count: model.articles.length },
    { page: "site", label: labels.helpSite, icon: Globe },
    { page: "insights", label: labels.searchInsights, icon: BarChart3, count: model.missed.length },
    { page: "feedback", label: labels.feedback, icon: MessageCircle, count: model.openFeedbackCount },
  ];
  const due = model.articles.filter((a) => a.reviewDue).length;
  const reviewedThisQuarter = model.articles.filter((a) => a.reviewedThisQuarter).length;
  const reviewBase = reviewedThisQuarter + due;
  const reviewPct = reviewBase ? Math.round((reviewedThisQuarter / reviewBase) * 100) : 100;
  const counts = useMemo(() => {
    const map = new Map<string, number>();
    for (const a of model.articles) map.set(a.categoryId, (map.get(a.categoryId) ?? 0) + 1);
    return map;
  }, [model.articles]);

  const go = (page: HelpPage) => {
    model.setPage(page);
    model.setNavOpen(false);
    if (page === "articles") model.setReviewQueue(false);
    if (page !== "articles") model.setPanelOpen(false);
  };

  const openQueue = () => {
    model.setReviewQueue(true); model.setPage("articles"); model.setReaderOpen(false);
    model.setPanelOpen(false); model.setNavOpen(false);
  };
  return (
    <aside
      aria-label={labels.workspace}
      className={`${model.navOpen ? "fixed inset-y-0 start-0 z-50 flex shadow-floating" : "hidden"} w-[248px] shrink-0 flex-col bg-surface-muted min-[900px]:static min-[900px]:flex min-[900px]:shadow-none ${collapsed ? "min-[900px]:w-[68px]" : ""}`}
    >
      <div className="flex h-[64px] shrink-0 items-start gap-1 px-2 pt-3">
        <Menu
          align="start"
          trigger={
            <button type="button" aria-label={labels.switchWorkspace} className={`flex h-10 min-w-0 flex-1 items-center gap-2.5 rounded-[14px] ps-2.5 text-start hover:bg-surface ${focusRing} ${collapsed ? "justify-center ps-0" : ""}`}>
              {model.props.logo ?? (
                model.props.logoUrl ? (
                  <img src={model.props.logoUrl} alt="" className="size-6 shrink-0 rounded-[6px] object-cover" />
                ) : (
                  <span aria-hidden className="inline-flex size-6 shrink-0 items-center justify-center rounded-[7px] bg-foreground text-background">
                    <Sprout className="size-4" aria-hidden />
                  </span>
                )
              )}
              {!collapsed ? (
                <>
                  <span className="truncate text-sm font-medium text-foreground">
                    {model.brand}{labels.workspace}
                  </span>
                  <ChevronDown className="size-3.5 shrink-0 text-muted" aria-hidden />
                </>
              ) : null}
            </button>
          }
          entries={[
            { label: `${model.brand}${labels.workspace}`, checked: true, onSelect: () => undefined },
            { label: labels.settings, icon: <Settings className="size-4" aria-hidden />, onSelect: () => model.showToast(labels.settings) },
          ]}
        />
        <button type="button" aria-label={labels.closeNavigation} onClick={() => model.setNavOpen(false)} className={`${iconButton} min-[900px]:hidden`}><X className="size-4" aria-hidden /></button>
        <Tip label={collapsed ? labels.expandSidebar : labels.collapseSidebar}>
          <button
            type="button"
            aria-label={collapsed ? labels.expandSidebar : labels.collapseSidebar}
            onClick={() => model.setCollapsed(!collapsed)}
            className={`${iconButton} hidden min-[900px]:inline-flex`}
          >
            <PanelLeft className={`size-4 ${dir === "rtl" ? "-scale-x-100" : ""}`} aria-hidden />
          </button>
        </Tip>
      </div>

      <nav className={`${scrollArea} flex-1 px-2 pb-3`}>
        <ul className="space-y-0.5">
          {nav.map((item) => {
            const Icon = item.icon;
            const active = model.page === item.page && !model.reviewQueue;
            return (
              <li key={item.page}>
                <button
                  type="button"
                  aria-current={active ? "page" : undefined}
                  title={collapsed ? item.label : undefined}
                  onClick={() => go(item.page)}
                  className={`flex h-8 w-full items-center gap-2.5 rounded-[10px] pe-2.5 ps-3 text-sm transition-colors ${collapsed ? "justify-center px-0" : ""} ${focusRing} ${active ? "bg-accent/10 text-accent-strong dark:text-accent" : "text-secondary hover:bg-surface hover:text-foreground"}`}
                >
                  <Icon className={`size-4 shrink-0 ${active ? "" : "text-muted"}`} aria-hidden />
                  {!collapsed ? <span className="flex-1 truncate text-start">{item.label}</span> : null}
                  {!collapsed && item.count !== undefined ? <span className="tabular-nums text-muted">{item.count}</span> : null}
                </button>
              </li>
            );
          })}
        </ul>
        {!collapsed ? (
          <>
            <button
              type="button"
              aria-expanded={collectionsOpen}
              onClick={() => setCollectionsOpen(!collectionsOpen)}
              className={`ms-2 mt-[21px] flex h-[22px] items-center gap-1 rounded-[8px] px-1 text-xs text-muted hover:text-foreground ${focusRing}`}
            >
              <Layers className="size-4 shrink-0" aria-hidden />
              <span>{labels.collections}</span>
              <ChevronDown className={`size-3.5 transition-transform ${collectionsOpen ? "" : dir === "rtl" ? "rotate-90" : "-rotate-90"}`} aria-hidden />
            </button>
            {collectionsOpen ? (
              <ul className="mt-[3px] space-y-0.5">
                {model.categories.map((category) => {
                  const count = counts.get(category.id) ?? 0;
                  const isOpen = expanded === category.id;
                  const active =
                    model.page === "articles" &&
                    (model.collectionFilter === category.id ||
                      (model.readerOpen && model.selected?.categoryId === category.id));
                  return (
                    <li key={category.id}>
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        aria-label={`${category.name}, ${fill(labels.articlesInCollection, { count })}`}
                        onClick={() => {
                          setExpanded(isOpen ? null : category.id);
                          model.setCollectionFilter(category.id);
                          model.setPage("articles");
                          model.setReaderOpen(false);
                          model.setPanelOpen(false);
                          model.setNavOpen(false);
                        }}
                        className={`flex h-8 w-full items-center gap-2.5 rounded-[10px] pe-2.5 ps-3 text-sm transition-colors ${focusRing} ${active ? "bg-accent/10 text-accent-strong dark:text-accent" : "text-secondary hover:bg-surface hover:text-foreground"}`}
                      >
                        <span className={active ? "" : "text-muted"}><CategoryIcon category={category} size="size-4" /></span>
                        <span className="flex-1 truncate text-start">{category.shortName ?? category.name}</span>
                        <span className="tabular-nums text-muted">{count}</span>
                        <ChevronRight className={`size-3.5 shrink-0 text-muted transition-transform ${isOpen ? "rotate-90" : dir === "rtl" ? "rotate-180" : ""}`} aria-hidden />
                      </button>
                      {isOpen ? (
                        <ul className="ms-4 space-y-0.5">
                          <li>
                            <button type="button" onClick={() => { model.setCollectionFilter(category.id); model.setPage("articles"); model.setReaderOpen(false); model.setPanelOpen(false); model.setNavOpen(false); }} className={`flex h-8 w-full items-center gap-2.5 rounded-[10px] pe-2.5 ps-3 text-start text-sm text-secondary hover:bg-surface ${focusRing}`}>
                              <FileIcon className="size-4 shrink-0 text-muted" aria-hidden />
                              <span className="truncate">{labels.all} {labels.articles.toLowerCase()}</span>
                            </button>
                          </li>
                          {model.articles.filter((a) => a.categoryId === category.id).map((article) => (
                            <li key={article.id}>
                              <button
                                type="button"
                                onClick={() => { model.setPage("articles"); model.openArticle(article); model.setNavOpen(false); }}
                                className={`flex h-8 w-full items-center gap-2.5 rounded-[10px] pe-2.5 ps-3 text-start text-sm ${focusRing} ${model.selectedId === article.id && model.readerOpen ? "bg-accent/10 font-medium text-accent-strong dark:text-accent" : "text-secondary hover:bg-surface"}`}
                              >
                                <FileIcon className="size-4 shrink-0 text-muted" aria-hidden />
                                <span className="truncate">{article.title}</span>
                              </button>
                            </li>
                          ))}
                        </ul>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
            ) : null}
          </>
        ) : null}
      </nav>

      {!collapsed ? (
        <div className="shrink-0 px-4 pb-1 pt-3">
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-sm text-foreground">{labels.quarterlyReview}</span>
            <span className="text-sm tabular-nums text-secondary"><Counter value={reviewPct} suffix="%" /></span>
          </div>
          <span className="mt-2.5 block h-[3px] overflow-hidden rounded-pill bg-border">
            <motion.span
              className="block h-full rounded-pill bg-accent"
              initial={false}
              animate={{ width: `${reviewPct}%` }}
              transition={pickTransition(reduced, motionTokens.spring.smooth)}
            />
          </span>
          <div className="mt-1 flex items-center gap-1.5 text-sm text-secondary">
            <CalendarClock className="size-4 shrink-0 text-muted" aria-hidden />
            <span className="whitespace-nowrap [unicode-bidi:isolate]">{fill(labels.articlesToCheck, { count: due })}</span>
            <button
              type="button"
              aria-label={labels.openReviewQueue}
              onClick={openQueue}
              className={`ms-auto inline-flex h-8 items-center rounded-[13px] px-3 text-foreground transition-colors hover:bg-surface ${focusRing} ${model.reviewQueue ? "bg-surface" : ""}`}
            >
              {labels.review}
            </button>
          </div>
        </div>
      ) : null}

      <div className={`flex shrink-0 items-center px-2 pb-2 pt-1 ${collapsed ? "justify-center" : ""}`}>
        <Menu
          align="start"
          trigger={
            <button type="button" className={`flex h-12 min-w-0 flex-1 items-center gap-2.5 rounded-[10px] pe-2.5 ps-1.5 text-start hover:bg-surface ${focusRing} ${collapsed ? "flex-none justify-center px-0" : ""}`}>
              <Avatar name={model.viewer.name} src={model.viewer.avatar} />
              {!collapsed ? (
                <>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium leading-[18px] text-foreground">{model.viewer.name}</span>
                    <span className="block truncate text-xs leading-[16px] text-muted">{model.viewer.email ?? ""}</span>
                  </span>
                  <ChevronsUpDown className="size-3.5 shrink-0 text-muted" aria-hidden />
                </>
              ) : null}
            </button>
          }
          entries={[
            { label: labels.profile, icon: <UserRound className="size-4" aria-hidden />, onSelect: () => model.showToast(labels.profile) },
            { label: labels.settings, icon: <Settings className="size-4" aria-hidden />, onSelect: () => model.showToast(labels.settings) },
            { label: labels.signOut, icon: <LogOut className="size-4" aria-hidden />, onSelect: () => model.showToast(labels.signOut) },
          ]}
        />
      </div>
    </aside>
  );
}
