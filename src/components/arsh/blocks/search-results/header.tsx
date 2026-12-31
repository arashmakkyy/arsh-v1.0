import { Search, SlidersHorizontal, X } from "lucide-react";
import { AnimatePresence } from "motion/react";
import { Kbd } from "./parts";
import { SuggestionsMenu } from "./panels";
import type { useSearch } from "./use-search";

export function QueryHeader({
  s,
  workspace,
}: {
  s: ReturnType<typeof useSearch>;
  workspace: string;
}) {
  const {
    reduced, inputRef, input, setInput, suggestOpen, setSuggestOpen, suggestIndex,
    setSuggestIndex, suggestions, run, onInputKey, activeFilterCount, setFiltersOpen,
  } = s;
  return (
      <header className="relative z-30 flex gap-2 border-b border-border-subtle px-4 py-3 @min-[680px]:px-5 @min-[680px]:py-4">
        <form
          role="search"
          onSubmit={(e) => e.preventDefault()}
          className="flex h-10 min-w-0 flex-1 items-center gap-2 rounded-[14px] border border-border bg-surface-muted ps-3 pe-2 @min-[680px]:h-11 @min-[680px]:ps-4"
        >
          <Search className="size-[18px] shrink-0 text-muted" strokeWidth={1.5} aria-hidden />
          <label htmlFor="search-results-query" className="sr-only">
            Search {workspace}
          </label>
          <input
            ref={inputRef}
            id="search-results-query"
            role="combobox"
            aria-expanded={suggestOpen}
            aria-controls="search-results-suggestions"
            aria-activedescendant={
              suggestIndex >= 0 ? `search-suggestion-${suggestIndex}` : undefined
            }
            value={input}
            placeholder={`Search ${workspace}`}
            onChange={(e) => setInput(e.target.value)}
            onFocus={() => setSuggestOpen(true)}
            onBlur={() => setTimeout(() => setSuggestOpen(false), 120)}
            onKeyDown={onInputKey}
            className="min-w-0 flex-1 bg-transparent text-[15px] leading-[1.4] text-foreground outline-none placeholder:text-muted"
          />
          {input && (
            <button
              type="button"
              aria-label="Clear search text"
              onClick={() => {
                setInput("");
                inputRef.current?.focus();
              }}
              className="flex size-10 shrink-0 items-center justify-center rounded-[8px] text-muted outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-focus @min-[680px]:size-9"
            >
              <X className="size-4" strokeWidth={1.5} aria-hidden />
            </button>
          )}
          {!suggestOpen && (
            <Kbd className="me-1 hidden h-6 min-w-6 rounded-[7px] px-1.5 @min-[680px]:inline-flex">
              /
            </Kbd>
          )}
        </form>
        <button
          type="button"
          onClick={() => setFiltersOpen(true)}
          className="flex h-10 shrink-0 items-center gap-2 rounded-[14px] border border-border bg-surface px-3 text-[13px] leading-[1.4] font-medium text-foreground outline-none focus-visible:ring-2 focus-visible:ring-focus @min-[680px]:hidden"
        >
          <SlidersHorizontal className="size-4" strokeWidth={1.5} aria-hidden />
          Filters
          {activeFilterCount > 0 && (
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-control-on px-1 text-[11px] font-medium text-control-glyph tabular-nums">
              {activeFilterCount}
            </span>
          )}
        </button>

        <AnimatePresence>
          {suggestOpen && (
            <SuggestionsMenu
              suggestions={suggestions}
              index={suggestIndex}
              reduced={!!reduced}
              onHover={setSuggestIndex}
              onPick={run}
            />
          )}
        </AnimatePresence>
      </header>

  );
}
