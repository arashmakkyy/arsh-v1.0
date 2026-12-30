import { useRef } from "react";
import { cn } from "./cn";
import { ACCENT_BG, ACCENT_RING, ACCENT_TEXT, ACCENT_TINT, RollNumber, STATUS_META } from "./parts";
import type { FeedbackStatus } from "./types";

export type Sort = "top" | "new";
export type Filter = "all" | FeedbackStatus;

interface ToolbarProps {
  statuses: { id: FeedbackStatus; name: string }[];
  counts: Map<Filter, number>;
  filter: Filter;
  sort: Sort;
  onFilter: (filter: Filter) => void;
  onSort: (sort: Sort) => void;
}

export function Toolbar({ statuses, counts, filter, sort, onFilter, onSort }: ToolbarProps) {
  const sortRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const onSortKeyDown = (event: React.KeyboardEvent, index: number) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
    const forward = (event.key === "ArrowRight") !== rtl;
    const nextIndex = (index + (forward ? 1 : -1) + 2) % 2;
    onSort(nextIndex === 0 ? "top" : "new");
    sortRefs.current[nextIndex]?.focus();
  };

  const filterButton = (id: Filter, name: string) => {
    const selected = filter === id;
    const Icon = id === "all" ? null : STATUS_META[id].Icon;
    return (
      <button
        key={id}
        type="button"
        role="radio"
        aria-checked={selected}
        onClick={() => onFilter(id)}
        className={cn(
          "inline-flex h-8 shrink-0 items-center gap-1.5 rounded-[14px] px-2 text-[13px] font-medium leading-[18.85px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-outline)] @max-[640px]:text-xs @max-[640px]:leading-[17.4px]",
          selected ? "" : "text-secondary hover:bg-surface-muted",
        )}
        style={
          selected
            ? { color: ACCENT_TEXT, backgroundColor: ACCENT_TINT, boxShadow: ACCENT_RING }
            : undefined
        }
      >
        {Icon ? <Icon size={14} strokeWidth={1.5} aria-hidden="true" /> : null}
        <span>
          <bdi dir="ltr">{name}</bdi>
        </span>
        <span
          className={cn(
            "inline-flex size-[18px] items-center justify-center rounded-full text-xs leading-[16.8px]",
            selected ? "text-white" : "text-muted",
          )}
          style={selected ? { backgroundColor: ACCENT_BG } : undefined}
        >
          <RollNumber value={counts.get(id) ?? 0} height={16.8} />
        </span>
      </button>
    );
  };

  return (
    <div className="mt-3 flex items-start justify-between gap-3 @max-[640px]:flex-col">
      <div role="radiogroup" aria-label="Filter by status" className="flex flex-wrap gap-[2px]">
        {filterButton("all", "All")}
        {statuses.map((status) => filterButton(status.id, status.name))}
      </div>
      <div
        role="radiogroup"
        aria-label="Sort requests"
        className="flex h-8 shrink-0 items-center rounded-[14px] border border-border bg-surface-muted p-[3px]"
      >
        {(["top", "new"] as Sort[]).map((option, index) => {
          const selected = sort === option;
          return (
            <button
              key={option}
              ref={(node) => {
                sortRefs.current[index] = node;
              }}
              type="button"
              role="radio"
              aria-checked={selected}
              tabIndex={selected ? 0 : -1}
              onClick={() => onSort(option)}
              onKeyDown={(event) => onSortKeyDown(event, index)}
              className={cn(
                "inline-flex h-6 items-center rounded-[10px] px-3 text-xs font-medium leading-[17.4px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-outline)]",
                selected ? "" : "text-secondary",
              )}
              style={
                selected
                  ? { color: ACCENT_TEXT, backgroundColor: ACCENT_TINT, boxShadow: ACCENT_RING }
                  : undefined
              }
            >
              {option === "top" ? "Top" : "New"}
            </button>
          );
        })}
      </div>
    </div>
  );
}
