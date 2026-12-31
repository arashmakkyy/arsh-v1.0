import { AnimatePresence, motion } from "motion/react";
import { cn } from "./cn";
import { motionTokens, pickTransition } from "./motion";
import { Kbd, SortControl } from "./parts";
import { BottomSheet, FacetsPanel } from "./panels";
import { QueryHeader } from "./header";
import { Preview } from "./preview";
import { ChipsBar, EmptyState, ResultRow, SkeletonRows } from "./rows";
import type { SearchKind } from "./data";
import { useSearch, type SearchResultsProps } from "./use-search";

export type { SearchResultsProps } from "./use-search";

function secondsFor(query: string, count: number): string {
  return (0.08 + ((count * 3 + query.length) % 13) / 100).toFixed(2);
}

export function SearchResults(props: SearchResultsProps) {
  const s = useSearch(props);
  const {
    reduced, rootRef, listRef, query, loading, sort, setSort, cursor, setCursor,
    filtersOpen, setFiltersOpen, previewOpen, setPreviewOpen, start, monthCount,
    facets, setFacets, visible, typeCounts, teamCounts, terms, active, teamLabel,
    run, toggleIn, activeFilterCount, clearAll, chips, removeChip,
    openResult, onListKey, fix, teams, today, suggestedSearches,
  } = s;
  const { workspace = "Northwind", onOpen, className } = props;

  const facetsPanel = (
    <FacetsPanel
      teams={teams}
      facets={facets}
      typeCounts={typeCounts}
      teamCounts={teamCounts}
      start={start}
      monthCount={monthCount}
      activeFilterCount={activeFilterCount}
      onToggleType={(id) =>
        setFacets((f) => ({ ...f, types: toggleIn(f.types, id) as Set<SearchKind> }))
      }
      onToggleTeam={(id) => setFacets((f) => ({ ...f, teams: toggleIn(f.teams, id) }))}
      onEdited={(edited) => setFacets((f) => ({ ...f, edited }))}
      onClearAll={clearAll}
    />
  );

  return (
    <section
      ref={rootRef}
      aria-label={`Search ${workspace}`}
      className={cn(
        "@container relative flex h-full w-full flex-col bg-surface font-sans text-[13px] leading-[1.4] tracking-[-0.01em] text-foreground",
        className,
      )}
    >
      <QueryHeader s={s} workspace={workspace} />
      <div className="flex min-h-0 flex-1">
        <aside
          aria-label="Filters"
          className="hidden w-[236px] shrink-0 overflow-y-auto border-e border-border-subtle px-5 pt-[18px] pb-5 pe-[18px] @min-[680px]:block"
        >
          {facetsPanel}
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 pt-3 pb-3 @min-[680px]:px-[22px] @min-[680px]:pt-4">
            <p className="flex h-5 items-center text-[13px] leading-[1.4] text-secondary">
              <span className="font-medium text-foreground">
                <motion.span
                  key={visible.length}
                  initial={reduced ? false : { y: 6, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={pickTransition(reduced, motionTokens.spring.responsive)}
                  className="inline-block tabular-nums"
                >
                  {visible.length}
                </motion.span>{" "}
                {visible.length === 1 ? "result" : "results"}
              </span>
              <span className="ms-1 text-muted">
                in <span className="tabular-nums">{secondsFor(query, visible.length)}</span>{" "}
                seconds
              </span>
            </p>
            <div className="ms-auto @max-[679px]:ms-0">
              <SortControl sort={sort} onSort={setSort} />
            </div>
          </div>

          <div
            ref={listRef}
            tabIndex={0}
            onKeyDown={onListKey}
            aria-busy={loading}
            className="min-h-0 flex-1 overflow-y-auto px-2 pb-5 outline-none @min-[680px]:px-[18px]"
          >
            <p role="status" className="sr-only">
              {loading
                ? `Searching for ${query}`
                : `${visible.length} results for ${query}`}
            </p>
            {chips.length > 0 && (
              <div className="mb-2">
                <ChipsBar chips={chips} onRemove={removeChip} onClearAll={clearAll} />
              </div>
            )}
            {loading ? (
              <SkeletonRows reduced={!!reduced} />
            ) : visible.length === 0 ? (
              <EmptyState
                query={query}
                fix={fix}
                suggestions={suggestedSearches}
                onPick={run}
              />
            ) : (
              <>
                <ul
                  role="listbox"
                  aria-label={`Results for ${query}`}
                  aria-activedescendant={`search-result-${Math.min(cursor, visible.length - 1)}`}
                  className="flex flex-col gap-[2px]"
                >
                  {visible.map((result, i) => (
                    <ResultRow
                      key={result.id}
                      id={`search-result-${i}`}
                      result={result}
                      terms={terms}
                      teamLabel={teamLabel(result.team)}
                      today={today}
                      active={i === Math.min(cursor, visible.length - 1)}
                      onActivate={() => setCursor(i)}
                      onOpen={() => openResult(i)}
                    />
                  ))}
                </ul>
                <p className="flex items-center gap-1 px-4 pt-[18px] text-[12px] leading-[1.4] text-muted @max-[679px]:hidden">
                  <Kbd>↑</Kbd>
                  <Kbd>↓</Kbd>
                  <span className="ms-1 me-2">to move,</span>
                  <Kbd>↵</Kbd>
                  <span className="ms-1 me-2">to open,</span>
                  <Kbd>/</Kbd>
                  <span className="ms-1">to search</span>
                </p>
              </>
            )}
          </div>
        </div>

        <aside className="hidden w-[340px] shrink-0 overflow-y-auto border-s border-border-subtle px-5 pt-[18px] pb-5 @min-[1120px]:block">
          <AnimatePresence mode="wait">
            {active && (
              <motion.div
                key={active.id}
                initial={{ opacity: 0, y: reduced ? 0 : 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={pickTransition(reduced, motionTokens.spring.smooth)}
              >
                <Preview
                  result={active}
                  terms={terms}
                  teamLabel={teamLabel(active.team)}
                  today={today}
                  onOpen={onOpen}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </aside>
      </div>

      <AnimatePresence>
        {(filtersOpen || (previewOpen && active)) && (
          <BottomSheet
            label={filtersOpen ? "Filters" : (active?.title ?? "Preview")}
            reduced={!!reduced}
            onClose={() => {
              setFiltersOpen(false);
              setPreviewOpen(false);
            }}
            footer={
              filtersOpen ? (
                <div className="flex shrink-0 gap-2 border-t border-border-subtle px-5 py-3">
                  <button
                    type="button"
                    onClick={clearAll}
                    className="h-11 flex-1 rounded-[14px] border border-border bg-surface text-[13px] font-medium text-foreground outline-none focus-visible:ring-2 focus-visible:ring-focus"
                  >
                    Clear all
                  </button>
                  <button
                    type="button"
                    onClick={() => setFiltersOpen(false)}
                    className="h-11 flex-1 rounded-[14px] bg-control-on text-[13px] font-medium text-control-glyph outline-none focus-visible:ring-2 focus-visible:ring-focus"
                  >
                    Show {visible.length} {visible.length === 1 ? "result" : "results"}
                  </button>
                </div>
              ) : undefined
            }
          >
            {filtersOpen ? (
              facetsPanel
            ) : active ? (
              <Preview
                result={active}
                terms={terms}
                teamLabel={teamLabel(active.team)}
                today={today}
                onOpen={onOpen}
              />
            ) : null}
          </BottomSheet>
        )}
      </AnimatePresence>
    </section>
  );
}

export default SearchResults;
