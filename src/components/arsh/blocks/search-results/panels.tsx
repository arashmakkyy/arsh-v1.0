import type { ReactNode } from "react";
import { Clock, Search } from "lucide-react";
import { motion } from "motion/react";
import { cn } from "./cn";
import { motionTokens, pickTransition } from "./motion";
import { FacetGroup } from "./parts";
import { EditedSlider } from "./slider";
import type { SearchKind, SearchTeam } from "./data";
import { KIND_LABELS, type FacetState } from "./search";

const KIND_ORDER: SearchKind[] = ["doc", "person", "file"];

export function FacetsPanel({
  teams,
  facets,
  typeCounts,
  teamCounts,
  start,
  monthCount,
  activeFilterCount,
  onToggleType,
  onToggleTeam,
  onEdited,
  onClearAll,
}: {
  teams: SearchTeam[];
  facets: FacetState;
  typeCounts: Record<SearchKind, number>;
  teamCounts: Map<string, number>;
  start: Date;
  monthCount: number;
  activeFilterCount: number;
  onToggleType: (id: string) => void;
  onToggleTeam: (id: string) => void;
  onEdited: (value: [number, number]) => void;
  onClearAll: () => void;
}) {
  return (
    <div className="flex flex-col gap-5">
      <div className="flex h-8 items-center justify-between">
        <h3 className="text-[15px] leading-[1.1] font-medium text-foreground">Filters</h3>
        {activeFilterCount > 0 && (
          <button
            type="button"
            onClick={onClearAll}
            className="h-8 rounded-[12px] border border-transparent px-3 text-[13px] leading-[1.4] font-medium text-muted outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-focus"
          >
            Clear all
          </button>
        )}
      </div>
      <FacetGroup
        legend="Type"
        options={KIND_ORDER.map((k) => ({
          id: k,
          label: KIND_LABELS[k],
          count: typeCounts[k],
          checked: facets.types.has(k),
        }))}
        onToggle={onToggleType}
      />
      <FacetGroup
        legend="Team"
        options={teams.map((t) => ({
          id: t.id,
          label: t.label,
          count: teamCounts.get(t.id) ?? 0,
          checked: facets.teams.has(t.id),
        }))}
        onToggle={onToggleTeam}
      />
      <EditedSlider start={start} count={monthCount} value={facets.edited} onChange={onEdited} />
    </div>
  );
}

export interface Suggestion {
  label: string;
  group: "Recent" | "Suggested";
}

export function SuggestionsMenu({
  suggestions,
  index,
  reduced,
  onHover,
  onPick,
}: {
  suggestions: Suggestion[];
  index: number;
  reduced: boolean;
  onHover: (index: number) => void;
  onPick: (label: string) => void;
}) {
  return (
    <motion.div
      id="search-results-suggestions"
      role="listbox"
      aria-label="Search suggestions"
      initial={{ opacity: 0, scale: 0.98, y: -4 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.98, y: -4 }}
      transition={pickTransition(reduced, motionTokens.spring.responsive)}
      className="absolute start-4 top-[calc(100%-10px)] z-40 w-[min(560px,calc(100%-32px))] origin-top rounded-[20px] border border-border bg-surface p-[7px] shadow-[var(--shadow-floating)] @min-[680px]:start-5"
    >
      {suggestions.map((s, i) => (
        <div
          key={`${s.group}-${s.label}`}
          className={i > 0 && suggestions[i - 1]?.group !== s.group ? "mt-2" : undefined}
        >
          {(i === 0 || suggestions[i - 1]?.group !== s.group) && (
            <p className="px-[10px] pt-[6px] pb-[2px] text-[12px] leading-[1.4] text-muted">{s.group}</p>
          )}
          <button
            type="button"
            id={`search-suggestion-${i}`}
            role="option"
            aria-selected={index === i}
            onMouseEnter={() => onHover(i)}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => onPick(s.label)}
            className={cn(
              "flex h-10 w-full items-center gap-3 rounded-[8px] px-3 text-start text-[13px] leading-[1.4] text-foreground outline-none",
              suggestions[i + 1]?.group === s.group && "mb-[2px]",
              index === i && "bg-surface-muted",
            )}
          >
            {s.group === "Recent" ? (
              <Clock className="size-4 shrink-0 text-muted" strokeWidth={1.5} aria-hidden />
            ) : (
              <Search className="size-4 shrink-0 text-muted" strokeWidth={1.5} aria-hidden />
            )}
            <bdi>{s.label}</bdi>
          </button>
        </div>
      ))}
    </motion.div>
  );
}

export function BottomSheet({
  label,
  reduced,
  onClose,
  footer,
  children,
}: {
  label: string;
  reduced: boolean;
  onClose: () => void;
  footer?: ReactNode;
  children: ReactNode;
}) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="absolute inset-0 z-50 bg-foreground/30"
      onClick={onClose}
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label={label}
        initial={{ y: reduced ? 0 : "100%" }}
        animate={{ y: 0 }}
        exit={{ y: reduced ? 0 : "100%" }}
        transition={pickTransition(reduced, motionTokens.spring.gentle)}
        onClick={(e) => e.stopPropagation()}
        className="absolute inset-x-0 bottom-0 flex max-h-[88%] flex-col rounded-t-[24px] bg-surface shadow-[var(--shadow-floating)]"
      >
        <div className="flex shrink-0 items-center justify-center pt-2.5">
          <span aria-hidden className="h-1 w-9 rounded-full bg-border-strong" />
        </div>
        <div className="min-h-0 overflow-y-auto px-5 pt-3 pb-5">{children}</div>
        {footer}
      </motion.div>
    </motion.div>
  );
}
