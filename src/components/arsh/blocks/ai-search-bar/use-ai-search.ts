import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useAutoPlay } from "./use-autoplay";
import type { AnswerState } from "./answer-panel";
import { buildOptions, groupResults, type Option } from "./derive";
export type { GroupedResults, Option } from "./derive";

import { sampleAnswer, sampleSearch, SAMPLE_GROUPS, SAMPLE_RECENT, SAMPLE_SUGGESTIONS } from "./sample-data";
import { DEFAULT_LABELS, type AiSearchBarProps, type AiSearchResult } from "./types";

const IDLE: AnswerState = { phase: "idle", text: "", sourceIds: [] };

export function useAiSearch(props: AiSearchBarProps) {
  const labels = useMemo(() => ({ ...DEFAULT_LABELS, ...props.labels }), [props.labels]);
  const groups = props.groups ?? SAMPLE_GROUPS;
  const suggestions = props.suggestions ?? SAMPLE_SUGGESTIONS;
  const simulated = !props.search && !props.answer;
  const [query, setQueryState] = useState("");
  const [results, setResults] = useState<AiSearchResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [answer, setAnswer] = useState<AnswerState>(IDLE);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [recent, setRecent] = useState<string[]>(props.recent ?? SAMPLE_RECENT);
  const [notice, setNotice] = useState<string | null>(null);
  const [announce, setAnnounce] = useState("");
  const [litId, setLitId] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const searchAbort = useRef<AbortController | null>(null);
  const answerAbort = useRef<AbortController | null>(null);
  const autoPlayRef = useRef(true);
  const propsRef = useRef(props);
  propsRef.current = props;
  const grouped = useMemo(() => groupResults(results, groups, labels.otherGroup), [groups, labels.otherGroup, results]);

  const flatResults = useMemo(() => grouped.flatMap((g) => g.results), [grouped]);
  const answerOpen = answer.phase !== "idle";

  const options = useMemo(
    () => buildOptions({ query, recent, suggestions, flatResults, answerOpen }),
    [answerOpen, flatResults, query, recent, suggestions]);

  const defaultActiveId = useCallback((): string | null => {
    if (!query.trim()) return options[0]?.id ?? null;
    if (answerOpen) return flatResults[0]?.id ?? null;
    return flatResults[0]?.id ?? "ask";
  }, [answerOpen, flatResults, options, query]);

  const addRecent = useCallback((value: string) => {
    const trimmed = value.trim();
    if (!trimmed) return;
    setRecent((prev) => [trimmed, ...prev.filter((r) => r !== trimmed)].slice(0, 3));
  }, []);

  const runSearch = useCallback((value: string) => {
    searchAbort.current?.abort();
    if (!value.trim()) {
      setResults([]);
      setSearching(false);
      return;
    }
    const controller = new AbortController();
    searchAbort.current = controller;
    const searchFn = propsRef.current.search;
    try {
      const outcome = searchFn ? searchFn(value, controller.signal) : sampleSearch(value);
      if (Array.isArray(outcome)) {
        setResults(outcome);
        setSearching(false);
      } else {
        setSearching(true);
        outcome
          .then((list) => {
            if (!controller.signal.aborted) setResults(list);
          })
          .catch(() => undefined)
          .finally(() => {
            if (!controller.signal.aborted) setSearching(false);
          });
      }
    } catch {
      setResults([]);
      setSearching(false);
    }
  }, []);

  const setQuery = useCallback(
    (value: string) => {
      setQueryState(value);
      setNotice(null);
      setCopied(false);
      answerAbort.current?.abort();
      setAnswer(IDLE);
      setLitId(null);
      runSearch(value);
    },
    [runSearch],
  );

  // Reset the active row whenever the view (query / answer) changes.
  const viewKey = `${query}|${answerOpen}`;
  const lastView = useRef(viewKey);
  useEffect(() => {
    if (lastView.current !== viewKey) {
      lastView.current = viewKey;
      setActiveId(defaultActiveId());
    } else if (activeId === null || !options.some((o) => o.id === activeId)) {
      setActiveId(defaultActiveId());
    }
  }, [activeId, defaultActiveId, options, viewKey]);

  const ask = useCallback(
    async (value: string) => {
      const trimmed = value.trim();
      if (!trimmed) return;
      answerAbort.current?.abort();
      const controller = new AbortController();
      answerAbort.current = controller;
      setNotice(null);
      setCopied(false);
      setLitId(null);
      setAnswer({ phase: "thinking", text: "", sourceIds: [] });
      setAnnounce(`${labels.asking}${simulated ? `. ${labels.simulatedAnswer}` : ""}`);
      propsRef.current.onAsk?.(trimmed);
      addRecent(trimmed);
      const currentResults = flatResults;
      try {
        const stream = propsRef.current.answer
          ? propsRef.current.answer({ query: trimmed, results: currentResults, signal: controller.signal })
          : sampleAnswer({ query: trimmed, results: currentResults, signal: controller.signal });
        let text = "";
        let sourceIds: string[] = [];
        for await (const event of stream) {
          if (controller.signal.aborted) return;
          if (event.type === "sources") {
            sourceIds = event.ids;
            setAnswer((prev) => ({ ...prev, sourceIds }));
          } else {
            text += event.text;
            setAnswer({ phase: "writing", text, sourceIds });
          }
        }
        if (controller.signal.aborted) return;
        setAnswer({ phase: "done", text, sourceIds });
        const ready =
          sourceIds.length > 0
            ? `${labels.answerReady}, ${sourceIds.length === 1 ? labels.source.replace("{count}", "1") : labels.sources.replace("{count}", String(sourceIds.length))}.`
            : `${labels.answerReady}.`;
        setAnnounce(`${ready}${simulated ? ` ${labels.simulatedAnswer}` : ""}`);
      } catch (error) {
        if (controller.signal.aborted) return;
        const message = error instanceof Error && error.message ? error.message : labels.errorFallback;
        setAnswer((prev) => ({ ...prev, phase: "error", error: message }));
        setAnnounce(message);
      }
    },
    [addRecent, flatResults, labels, simulated],
  );

  const closeAnswer = useCallback(() => {
    answerAbort.current?.abort();
    setAnswer(IDLE);
    setLitId(null);
    setAnnounce(labels.answerClosed);
    inputRef.current?.focus();
  }, [labels.answerClosed]);

  const clear = useCallback(() => {
    setQuery("");
    inputRef.current?.focus();
  }, [setQuery]);

  const openResult = useCallback(
    (result: AiSearchResult) => {
      addRecent(query);
      if (propsRef.current.onSelect) {
        propsRef.current.onSelect(result);
      } else {
        const message = labels.opened.replace("{title}", result.title);
        setNotice(message);
        setAnnounce(`${message}. ${labels.simulatedOpen}`);
      }
    },
    [addRecent, labels, query],
  );

  const pick = useCallback(
    (option: Option) => {
      if (option.kind === "ask") void ask(query);
      else if (option.kind === "recent") {
        setQuery(option.text);
        inputRef.current?.focus();
      } else if (option.kind === "suggestion") {
        setQuery(option.text);
        // Ask after the search for the suggestion has landed.
        requestAnimationFrame(() => void ask(option.text));
      } else openResult(option.result);
    },
    [ask, openResult, query, setQuery],
  );

  const move = useCallback(
    (delta: number) => {
      if (options.length === 0) return;
      const index = options.findIndex((o) => o.id === activeId);
      const next = options[(index + delta + options.length) % options.length];
      if (next) setActiveId(next.id);
    },
    [activeId, options],
  );

  const copyAnswer = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(answer.text.replace(/\[(\d+)\]/g, "[$1]").replace(/`/g, ""));
    } catch {
      /* clipboard unavailable; still confirm in the footer */
    }
    setCopied(true);
    setNotice(labels.copied);
    setAnnounce(labels.copied);
  }, [answer.text, labels.copied]);

  const stopAutoPlay = useCallback(() => {
    autoPlayRef.current = false;
  }, []);

  const shouldAutoPlay = props.autoPlay ?? simulated;
  useAutoPlay({
    enabled: shouldAutoPlay,
    suggestion: suggestions[0],
    rootRef,
    autoPlayRef,
    setQuery,
    setActiveId,
    ask,
  });

  useEffect(() => () => {
    searchAbort.current?.abort();
    answerAbort.current?.abort();
  }, []);

  return {
    labels, groups, suggestions, query, setQuery, results: flatResults, grouped,
    options, activeId, setActiveId, answer, answerOpen, searching, recent, notice,
    announce, litId, setLitId, copied, ask, closeAnswer, clear, pick, move,
    copyAnswer, stopAutoPlay, inputRef, rootRef,
  };
}
