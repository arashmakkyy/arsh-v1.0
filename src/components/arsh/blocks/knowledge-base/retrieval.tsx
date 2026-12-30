import { useState } from "react";
import { AnimatePresence } from "motion/react";
import { ArrowUpRight, Search, X } from "lucide-react";
import { cn } from "./cn";
import { SourceMark } from "./marks";
import { Dot, Switch } from "./parts";
import { ResultRow, type RankedChunk } from "./result-row";
import type { KnowledgeSource } from "./types";

export type { RankedChunk };

export function RetrievalView({
  query,
  setQuery,
  onSearch,
  searching,
  error,
  results,
  candidateCount,
  elapsedMs,
  sourcesById,
  indexedCount,
  indexedChunks,
  suggestions,
  rerank,
  setRerank,
  overlap,
}: {
  query: string;
  setQuery: (q: string) => void;
  onSearch: (q: string) => void;
  searching: boolean;
  error: string | null;
  results: RankedChunk[] | null;
  candidateCount: number;
  elapsedMs: number | null;
  sourcesById: Map<string, KnowledgeSource>;
  indexedCount: number;
  indexedChunks: number;
  suggestions: { question: string; sourceId: string }[];
  rerank: boolean;
  setRerank: (v: boolean) => void;
  overlap: number;
}) {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const visibleSuggestions = suggestions.filter((s) =>
    sourcesById.get(s.sourceId)?.status === "indexed" || !sourcesById.has(s.sourceId),
  );
  return (
    <div>
      <div className="px-5 pt-[15px] @max-[560px]:px-4">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (query.trim()) onSearch(query);
          }}
          className="flex h-12 items-center gap-2 rounded-[14px] border border-border bg-surface ps-[14px] pe-1.5 transition-colors focus-within:border-border-strong"
        >
          <Search size={17} className="shrink-0 text-muted" aria-hidden />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") setQuery("");
            }}
            placeholder="Ask what a customer would ask"
            aria-label="Test query"
            dir="auto"
            className="h-full min-w-0 flex-1 bg-transparent text-[13px] tracking-[-0.07px] text-foreground outline-none placeholder:text-muted"
          />
          <button
            type="button"
            aria-label="Clear query"
            aria-hidden={!query}
            tabIndex={query ? undefined : -1}
            disabled={!query}
            onClick={() => setQuery("")}
            className={cn(
              "-me-[14px] grid h-8 w-[42px] shrink-0 translate-y-[2px] place-items-center rounded-[13px] text-secondary outline-none transition-colors hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-[var(--focus-outline)]",
              !query && "invisible",
            )}
          >
            <X size={16} aria-hidden />
          </button>
          <button
            type="submit"
            aria-disabled={!query.trim() || searching}
            className={cn(
              "h-8 shrink-0 rounded-[13px] border border-accent bg-accent px-3 text-[13px] font-medium tracking-normal text-accent-foreground outline-none transition-opacity focus-visible:ring-2 focus-visible:ring-[var(--focus-outline)]",
              (!query.trim() || searching) && "opacity-[0.52]",
            )}
          >
            Search
          </button>
        </form>
        <div className="mt-1.5 flex items-center justify-between gap-3">
          <p dir="ltr" className="text-xs leading-[17.4px] tracking-[-0.07px] text-muted tabular-nums">
            {results ? (
              <>
                Top {results.length} of {candidateCount}
                {elapsedMs != null && (
                  <>
                    <Dot />
                    <span>{elapsedMs} ms</span>
                  </>
                )}
                <Dot />
                <span>by {rerank ? "reranker" : "similarity"}</span>
              </>
            ) : (
              <span>
                {indexedChunks} chunks from {indexedCount} sources
              </span>
            )}
          </p>
          <span className="flex items-center gap-2.5">
            <span className="text-[13px] leading-[18.85px] tracking-[-0.07px] text-secondary">
              Rerank
            </span>
            <Switch checked={rerank} onChange={setRerank} label="Rerank results" />
          </span>
        </div>
      </div>
      {searching ? (
        <div aria-hidden="true" className="px-5 pt-[15px] @max-[560px]:px-4">
          {[0, 1, 2].map((i) => (
            <div key={i} className="animate-pulse border-b border-border-subtle py-3 last:border-b-0">
              <div className="h-[13px] w-56 rounded bg-surface-muted" />
              <div className="mt-2.5 ms-[26px] h-[13px] w-full rounded bg-surface-muted @max-[560px]:ms-0" />
              <div className="mt-2 ms-[26px] h-[13px] w-2/3 rounded bg-surface-muted @max-[560px]:ms-0" />
            </div>
          ))}
        </div>
      ) : error ? (
        <p role="alert" className="px-5 pt-5 text-[13px] leading-[18.85px] text-danger @max-[560px]:px-4">
          {error}
        </p>
      ) : results ? (
        results.length ? (
          <ul className="border-t border-border-subtle pb-5">
            <AnimatePresence initial={false}>
              {results.map((r) => (
                <ResultRow
                  key={r.id}
                  result={r}
                  source={sourcesById.get(r.sourceId)}
                  query={query}
                  rerank={rerank}
                  overlap={overlap}
                  expanded={expandedId === r.id}
                  onToggle={() => setExpandedId(expandedId === r.id ? null : r.id)}
                />
              ))}
            </AnimatePresence>
          </ul>
        ) : (
          <p className="px-5 pt-5 text-[13px] leading-[18.85px] text-secondary @max-[560px]:px-4">
            No chunks matched that question. Try different words, or index more sources.
          </p>
        )
      ) : (
        <div className="px-5 pt-2 @max-[560px]:px-4">
          <p dir="auto" className="text-[13px] leading-[18.85px] tracking-[-0.07px] text-secondary">
            See which chunks a question pulls back, and how reranking changes the order.
          </p>
          <div className="mt-2 -mx-2.5">
            {visibleSuggestions.map((s) => (
              <button
                key={s.question}
                type="button"
                onClick={() => {
                  setQuery(s.question);
                  onSearch(s.question);
                }}
                className="group flex h-11 w-full items-center gap-3 rounded-[10px] px-2.5 text-start outline-none transition-colors hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-[var(--focus-outline)]"
              >
                {sourcesById.get(s.sourceId) && (
                  <SourceMark kind={sourcesById.get(s.sourceId)!.kind} size={16} />
                )}
                <span dir="auto" className="min-w-0 flex-1 truncate text-[13px] leading-[18.85px] tracking-[-0.07px] text-foreground">
                  {s.question}
                </span>
                <ArrowUpRight size={15} className="shrink-0 text-accent opacity-0 transition-opacity group-hover:opacity-100" aria-hidden />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
