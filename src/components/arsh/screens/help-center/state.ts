import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { DEFAULT_ARTICLES } from "./data-articles";
import { DEFAULT_CATEGORIES, DEFAULT_FEEDBACK, DEFAULT_MISSED, DEFAULT_SEARCHES } from "./data";
import { DEFAULT_LABELS } from "./default-labels";
import { fill, type HelpCenterLabels } from "./labels";
import { searchArticles, slugId } from "./format";
import type { HelpArticle, HelpCenterProps, HelpPage } from "./types";
import type { ToastState } from "./ui/toast";

export type StatusFilter = "all" | "published" | "draft" | "review";
export type SortKey = "site" | "updated" | "views" | "title";

export function useHelpCenter(props: HelpCenterProps) {
  const labels: HelpCenterLabels = useMemo(
    () => ({ ...DEFAULT_LABELS, ...props.labels }),
    [props.labels],
  );
  const categories = props.categories ?? DEFAULT_CATEGORIES;
  const searches = props.searches ?? DEFAULT_SEARCHES;
  const viewer = props.viewer ?? { name: "Jordan Reyes", email: "jordan@fernway.app" };
  const brand = props.brand ?? "Fernway";
  const searchFn = props.search ?? searchArticles;

  const [articles, setArticles] = useState<HelpArticle[]>(() => props.articles ?? DEFAULT_ARTICLES);
  const [feedback, setFeedback] = useState(() => props.feedback ?? DEFAULT_FEEDBACK);
  const [missed, setMissed] = useState(() => props.missedSearches ?? DEFAULT_MISSED);
  const [page, setPage] = useState<HelpPage>(props.defaultPage ?? "articles");
  const [selectedId, setSelectedId] = useState<string | null>(props.defaultArticleId ?? null);
  const [readerOpen, setReaderOpen] = useState(Boolean(props.defaultArticleId));
  const [siteArticleId, setSiteArticleId] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [onlyMine, setOnlyMine] = useState(false);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortKey>("site");
  const [collectionFilter, setCollectionFilter] = useState<string | null>(null);
  const [reviewQueue, setReviewQueue] = useState(false);
  const [panelOpen, setPanelOpen] = useState(false);
  const [navOpen, setNavOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [editing, setEditing] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const toastTimer = useRef<number | undefined>(undefined);

  const showToast = useCallback((message: string, onUndo?: () => void) => {
    window.clearTimeout(toastTimer.current);
    setToast({
      id: Date.now(),
      message,
      actionLabel: onUndo ? labels.undo : undefined,
      onAction: onUndo,
    });
    setAnnouncement(message);
    toastTimer.current = window.setTimeout(() => setToast(null), 6500);
  }, [labels.undo]);

  useEffect(() => () => window.clearTimeout(toastTimer.current), []);

  const selected = articles.find((a) => a.id === selectedId) ?? null;
  const siteArticle = articles.find((a) => a.id === siteArticleId) ?? null;
  const openFeedbackCount = feedback.filter((f) => !f.resolved).length;

  const updateArticle = useCallback(
    (next: HelpArticle, notify = true) => {
      setArticles((prev) => prev.map((a) => (a.id === next.id ? next : a)));
      if (notify) props.onArticleChange?.(next);
    },
    [props],
  );

  const openArticle = useCallback(
    (article: HelpArticle, focusReader = true) => {
      setSelectedId(article.id);
      setReaderOpen(focusReader);
      setEditing(false);
      props.onArticleOpen?.(article);
    },
    [props],
  );

  const visibleArticles = useMemo(() => {
    let list = articles;
    if (reviewQueue) list = list.filter((a) => a.reviewDue || a.status === "review");
    if (collectionFilter) list = list.filter((a) => a.categoryId === collectionFilter);
    if (statusFilter !== "all") list = list.filter((a) => (a.status ?? "published") === statusFilter);
    if (onlyMine) list = list.filter((a) => a.author === viewer.name);
    if (query.trim()) list = searchFn(query.trim(), list);
    if (sort === "updated") list = [...list].sort((a, b) => (a.updatedDaysAgo ?? 999) - (b.updatedDaysAgo ?? 999));
    if (sort === "views") list = [...list].sort((a, b) => (b.views ?? 0) - (a.views ?? 0));
    if (sort === "title") list = [...list].sort((a, b) => a.title.localeCompare(b.title));
    return list;
  }, [articles, reviewQueue, collectionFilter, statusFilter, onlyMine, query, sort, searchFn, viewer.name]);

  const reorder = useCallback(
    (categoryId: string, orderedIds: string[], announceTitle?: string) => {
      setArticles((prev) => {
        const inCategory = orderedIds
          .map((id) => prev.find((a) => a.id === id))
          .filter((a): a is HelpArticle => Boolean(a));
        let cursor = 0;
        return prev.map((a) => (a.categoryId === categoryId && orderedIds.includes(a.id) ? inCategory[cursor++] ?? a : a));
      });
      props.onReorder?.(categoryId, orderedIds);
      if (announceTitle) {
        setAnnouncement(
          fill(labels.movedToPosition, {
            title: announceTitle,
            position: orderedIds.indexOf(selectedId ?? "") + 1,
            total: orderedIds.length,
          }),
        );
      }
    },
    [props, labels.movedToPosition, selectedId],
  );

  const createArticle = useCallback(
    (title?: string, categoryId?: string) => {
      const article: HelpArticle = {
        id: slugId("article"),
        title: title ?? labels.untitledArticle,
        categoryId: categoryId ?? collectionFilter ?? categories[0]?.id ?? "getting-started",
        summary: "",
        updated: labels.justNow,
        updatedDaysAgo: 0,
        readingMinutes: 1,
        status: "draft",
        views: 0,
        votes: 0,
        helpfulVotes: 0,
        author: viewer.name,
        visibility: "public",
        reviewed: "this quarter",
        searchesLanding: 0,
        sections: [{ heading: "Overview", body: "" }],
      };
      setArticles((prev) => [article, ...prev]);
      setPage("articles");
      setStatusFilter("all");
      setQuery("");
      setReviewQueue(false);
      openArticle(article);
      setEditing(true);
      props.onArticleChange?.(article);
      return article;
    },
    [labels, collectionFilter, categories, viewer.name, openArticle, props],
  );

  const togglePublish = useCallback(
    (article: HelpArticle) => {
      const publishing = article.status !== "published";
      const sections = publishing
        ? article.sections.flatMap((section) =>
            section.body.split(/\n\s*\n/).filter(Boolean).length > 1
              ? section.body.split(/\n\s*\n/).filter(Boolean).map((body, i) => ({
                  heading: i === 0 ? section.heading : `${section.heading} (${i + 1})`,
                  body,
                  steps: i === 0 ? section.steps : undefined,
                }))
              : [section],
          )
        : article.sections;
      const next: HelpArticle = {
        ...article,
        sections,
        status: publishing ? "published" : "draft",
        updated: labels.justNow,
        updatedDaysAgo: 0,
      };
      updateArticle(next);
      showToast(publishing ? labels.articlePublished : labels.articleUnpublished, () => updateArticle(article));
    },
    [labels, updateArticle, showToast],
  );

  const resolveFeedback = useCallback(
    (id: string) => {
      setFeedback((prev) => prev.map((f) => (f.id === id ? { ...f, resolved: true } : f)));
      showToast(labels.feedbackResolved, () =>
        setFeedback((prev) => prev.map((f) => (f.id === id ? { ...f, resolved: false } : f))),
      );
    },
    [labels.feedbackResolved, showToast],
  );

  const draftFromMissed = useCallback(
    (missedQuery: string) => {
      setMissed((prev) => prev.filter((m) => m.query !== missedQuery));
      createArticle(missedQuery.charAt(0).toUpperCase() + missedQuery.slice(1));
      showToast(labels.draftCreated);
    },
    [createArticle, labels.draftCreated, showToast],
  );

  return {
    props, labels, categories, searches, viewer, brand, searchFn,
    articles, feedback, setFeedback, missed, page, setPage,
    selected, selectedId, setSelectedId, readerOpen, setReaderOpen,
    siteArticle, setSiteArticleId, statusFilter, setStatusFilter,
    onlyMine, setOnlyMine, query, setQuery, sort, setSort,
    collectionFilter, setCollectionFilter, reviewQueue, setReviewQueue,
    panelOpen, setPanelOpen, navOpen, setNavOpen, collapsed, setCollapsed,
    editing, setEditing, toast, setToast, announcement, setAnnouncement,
    showToast, openFeedbackCount, updateArticle, openArticle,
    visibleArticles, reorder, createArticle, togglePublish,
    resolveFeedback, draftFromMissed,
  };
}

export type HelpModel = ReturnType<typeof useHelpCenter>;
