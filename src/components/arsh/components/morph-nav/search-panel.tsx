import { CornerDownLeft } from "lucide-react";
import type { MorphNavSearchEntry } from "./types";

interface SearchResultsProps {
  query: string;
  results: MorphNavSearchEntry[];
  activeIndex: number;
  onActiveChange: (index: number) => void;
  onPick: (entry: MorphNavSearchEntry) => void;
}

export function SearchResults({ query, results, activeIndex, onActiveChange, onPick }: SearchResultsProps) {
  const empty = query.trim().length > 0 && results.length === 0;
  return (
    <div className="p-2">
      <p aria-live="polite" className="px-3 pt-2.5 pb-1.5 text-xs leading-[17.4px] text-[var(--text-muted)]">
        {empty ? (
          <bdi>{`No results for “${query.trim()}”`}</bdi>
        ) : query.trim() ? (
          <bdi>{`${results.length} ${results.length === 1 ? "result" : "results"}`}</bdi>
        ) : (
          "Suggested"
        )}
      </p>
      {results.length ? (
        <ul role="listbox" aria-label="Search results" id="mn-search-listbox" className="flex flex-col gap-0.5">
          {results.map((entry, index) => {
            const active = index === activeIndex;
            return (
              <li
                key={`${entry.label}-${entry.group ?? ""}`}
                role="option"
                id={`mn-search-option-${index}`}
                aria-selected={active}
                onMouseEnter={() => onActiveChange(index)}
                onClick={() => onPick(entry)}
                className={`flex cursor-pointer items-center gap-3 rounded-[14px] px-3 py-[9px] transition-colors duration-100 ${
                  active ? "bg-[color-mix(in_oklab,var(--foreground)_4.5%,transparent)]" : ""
                }`}
              >
                {entry.icon ? (
                  <span
                    aria-hidden="true"
                    className="flex size-5 shrink-0 items-center justify-center text-[var(--text-muted)] [&_svg]:size-[17px]"
                  >
                    {entry.icon}
                  </span>
                ) : null}
                <span className="flex min-w-0 flex-1 flex-col gap-px">
                  <span className="truncate text-[13px] leading-[18.85px] font-medium text-foreground">
                    <bdi>{entry.label}</bdi>
                  </span>
                  {entry.description ? (
                    <span className="truncate text-xs leading-[17.4px] text-[var(--text-muted)]">
                      <bdi>{entry.description}</bdi>
                    </span>
                  ) : null}
                </span>
                {entry.group ? (
                  <span className="shrink-0 text-xs leading-[17.4px] text-[var(--text-muted)]">
                    <bdi>{entry.group}</bdi>
                  </span>
                ) : null}
                {active ? (
                  <CornerDownLeft aria-hidden="true" className="size-3.5 shrink-0 text-[var(--text-muted)] rtl:-scale-x-100" />
                ) : null}
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}
