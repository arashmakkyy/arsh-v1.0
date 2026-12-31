import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import { useReducedMotion } from "motion/react";
import {
  DEFAULT_RECENT,
  DEFAULT_SUGGESTED,
  DEFAULT_TEAMS,
  SAMPLE_RESULTS,
  isoDay,
  type SearchKind,
  type SearchResult,
  type SearchTeam,
} from "./data";
import {
  KIND_LABELS,
  filterResults,
  monthDomain,
  monthLabel,
  spellingFix,
  termsOf,
  type FacetState,
  type SearchSort,
} from "./search";
import type { ActiveChip } from "./rows";

export interface SearchResultsProps {
  results?: SearchResult[];
  teams?: SearchTeam[];
  recentSearches?: string[];
  suggestedSearches?: string[];
  defaultQuery?: string;
  defaultSort?: SearchSort;
  today?: string;
  workspace?: string;
  latency?: number;
  onSearch?: (query: string) => void;
  onOpen?: (result: SearchResult) => void;
  className?: string;
}

const KIND_ORDER: SearchKind[] = ["doc", "person", "file"];

export function useSearch(props: SearchResultsProps) {
  const {
    results = SAMPLE_RESULTS,
    teams = DEFAULT_TEAMS,
    recentSearches,
    suggestedSearches = DEFAULT_SUGGESTED,
    defaultQuery = "onboarding",
    defaultSort = "relevance",
    today = isoDay(2026, 9, 24),
    latency = 650,
    onSearch,
  } = props;
  const reduced = useReducedMotion();
  const rootRef = useRef<HTMLElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [input, setInput] = useState(defaultQuery);
  const [query, setQuery] = useState(defaultQuery);
  const [loading, setLoading] = useState(false);
  const [sort, setSort] = useState<SearchSort>(defaultSort);
  const [cursor, setCursor] = useState(0);
  const [suggestOpen, setSuggestOpen] = useState(false);
  const [suggestIndex, setSuggestIndex] = useState(-1);
  const [recent, setRecent] = useState<string[]>(recentSearches ?? DEFAULT_RECENT);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const { start, count: monthCount } = useMemo(() => monthDomain(today), [today]);
  const [facets, setFacets] = useState<FacetState>({
    types: new Set(),
    teams: new Set(),
    edited: [0, monthCount - 1],
  });

  const { results: visible, typeCounts, teamCounts } = useMemo(
    () => filterResults(results, query, facets, sort, today),
    [results, query, facets, sort, today],
  );
  const terms = useMemo(() => termsOf(query), [query]);
  const active = visible[Math.min(cursor, Math.max(visible.length - 1, 0))];
  const teamLabel = useCallback(
    (id: string) => teams.find((t) => t.id === id)?.label ?? id,
    [teams],
  );

  const run = useCallback(
    (next: string) => {
      setInput(next);
      setSuggestOpen(false);
      setSuggestIndex(-1);
      onSearch?.(next);
      setRecent((prev) => [next, ...prev.filter((r) => r !== next)].slice(0, 5));
      if (timer.current) clearTimeout(timer.current);
      if (latency > 0) {
        setLoading(true);
        timer.current = setTimeout(() => {
          setQuery(next);
          setCursor(0);
          setLoading(false);
        }, latency);
      } else {
        setQuery(next);
        setCursor(0);
      }
    },
    [latency, onSearch],
  );

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  useEffect(() => {
    const onKey = (e: globalThis.KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (e.key === "/" && !/INPUT|TEXTAREA|SELECT/.test(target.tagName) && !target.isContentEditable) {
        e.preventDefault();
        inputRef.current?.focus();
        inputRef.current?.select();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    listRef.current
      ?.querySelector(`#search-result-${cursor}`)
      ?.scrollIntoView({ block: "nearest" });
  }, [cursor]);

  const toggleIn = (set: Set<string>, id: string) => {
    const next = new Set(set);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    return next;
  };
  const editedActive = facets.edited[0] > 0 || facets.edited[1] < monthCount - 1;
  const activeFilterCount = facets.types.size + facets.teams.size + (editedActive ? 1 : 0);
  const clearAll = () =>
    setFacets({ types: new Set(), teams: new Set(), edited: [0, monthCount - 1] });

  const chips: ActiveChip[] = [
    ...KIND_ORDER.filter((k) => facets.types.has(k)).map((k) => ({
      key: `type:${k}`,
      label: "Type",
      value: KIND_LABELS[k],
    })),
    ...teams
      .filter((t) => facets.teams.has(t.id))
      .map((t) => ({ key: `team:${t.id}`, label: "Team", value: t.label })),
    ...(editedActive
      ? [{
          key: "edited",
          label: "Edited",
          value: `${monthLabel(start, facets.edited[0])} – ${monthLabel(start, facets.edited[1])}`,
        }]
      : []),
  ];
  const removeChip = (key: string) => {
    if (key === "edited") setFacets((f) => ({ ...f, edited: [0, monthCount - 1] }));
    else if (key.startsWith("type:"))
      setFacets((f) => ({ ...f, types: toggleIn(f.types, key.slice(5)) as Set<SearchKind> }));
    else setFacets((f) => ({ ...f, teams: toggleIn(f.teams, key.slice(5)) }));
  };

  const suggestions = [
    ...recent.map((label) => ({ label, group: "Recent" as const })),
    ...suggestedSearches.map((label) => ({ label, group: "Suggested" as const })),
  ];

  const openResult = (index: number) => {
    setCursor(index);
    if ((rootRef.current?.clientWidth ?? 0) < 1120) setPreviewOpen(true);
  };

  const onInputKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!suggestOpen && e.key === "ArrowDown") {
        listRef.current?.focus();
        return;
      }
      setSuggestOpen(true);
      setSuggestIndex((i) =>
        e.key === "ArrowDown"
          ? Math.min(i + 1, suggestions.length - 1)
          : Math.max(i - 1, -1),
      );
    } else if (e.key === "Enter") {
      e.preventDefault();
      run(suggestIndex >= 0 ? (suggestions[suggestIndex]?.label ?? input) : input);
    } else if (e.key === "Escape") {
      if (suggestOpen) setSuggestOpen(false);
      else setInput("");
    }
  };

  const onListKey = (e: KeyboardEvent) => {
    const last = visible.length - 1;
    if (e.key === "ArrowDown" || e.key === "j") {
      e.preventDefault();
      setCursor((c) => Math.min(c + 1, last));
    } else if (e.key === "ArrowUp" || e.key === "k") {
      e.preventDefault();
      if (cursor === 0) inputRef.current?.focus();
      else setCursor((c) => Math.max(c - 1, 0));
    } else if (e.key === "Home") {
      e.preventDefault();
      setCursor(0);
    } else if (e.key === "End") {
      e.preventDefault();
      setCursor(last);
    } else if ((e.key === "Enter" || e.key === " ") && active) {
      e.preventDefault();
      openResult(cursor);
    } else if (e.key === "Escape") {
      inputRef.current?.focus();
    }
  };

  const vocabulary = useMemo(() => {
    const words = new Set<string>();
    for (const r of results)
      for (const w of `${r.title} ${r.snippet}`.toLowerCase().split(/[^a-z]+/))
        if (w.length > 3) words.add(w);
    return [...words];
  }, [results]);
  const fix = visible.length === 0 ? spellingFix(query, vocabulary) : null;

  return {
    reduced, rootRef, inputRef, listRef, input, setInput, query, loading, sort, setSort,
    cursor, setCursor, suggestOpen, setSuggestOpen, suggestIndex, setSuggestIndex,
    filtersOpen, setFiltersOpen, previewOpen, setPreviewOpen, start, monthCount,
    facets, setFacets, visible, typeCounts, teamCounts, terms, active, teamLabel,
    run, toggleIn, activeFilterCount, clearAll, chips, removeChip, suggestions,
    openResult, onInputKey, onListKey, fix, teams, today, suggestedSearches,
  };
}
