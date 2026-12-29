import { ArrowDown, Check, Search, X } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useId, useRef } from "react";
import { fill } from "./labels";
import { BookmarkPlusGlyph } from "./parts";
import { motionTokens, pickTransition } from "./motion";
import type { AgentMemoryLabels, CapturedMemory, MemoryGroup, MemoryGroupId } from "./types";

export type Filter = "all" | MemoryGroupId;

export function FilterBar({
  groups,
  filter,
  onFilter,
  labels,
  searchOpen,
  query,
  onOpenSearch,
  onCloseSearch,
  onQuery,
}: {
  groups: MemoryGroup[];
  filter: Filter;
  onFilter: (f: Filter) => void;
  labels: AgentMemoryLabels;
  searchOpen: boolean;
  query: string;
  onOpenSearch: () => void;
  onCloseSearch: () => void;
  onQuery: (q: string) => void;
}) {
  const reduced = useReducedMotion();
  const uid = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const searchBtnRef = useRef<HTMLButtonElement>(null);
  const wasOpen = useRef(false);

  useEffect(() => {
    if (searchOpen) inputRef.current?.focus();
    else if (wasOpen.current) searchBtnRef.current?.focus();
    wasOpen.current = searchOpen;
  }, [searchOpen]);

  const options: { id: Filter; label: string }[] = [
    { id: "all", label: labels.all },
    ...groups.map((g) => ({ id: g.id as Filter, label: g.label })),
  ];

  const onPillKey = (e: React.KeyboardEvent, index: number) => {
    const rtl = (e.currentTarget as HTMLElement).closest("[dir='rtl']") != null;
    let next: number | null = null;
    if (e.key === "ArrowRight") next = index + (rtl ? -1 : 1);
    else if (e.key === "ArrowLeft") next = index + (rtl ? 1 : -1);
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = options.length - 1;
    if (next === null) return;
    e.preventDefault();
    const target = options[(next + options.length) % options.length]!;
    onFilter(target.id);
    requestAnimationFrame(() => {
      document
        .querySelector<HTMLButtonElement>(`[data-pill="${uid}-${target.id}"]`)
        ?.focus();
    });
  };

  return (
    <div className="relative flex items-center gap-2 px-2 pt-3">
      <AnimatePresence initial={false} mode="wait">
        {searchOpen ? (
          <motion.div
            key="search"
            initial={{ opacity: 0, scaleX: reduced ? 1 : 0.96 }}
            animate={{ opacity: 1, scaleX: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduced ? 0 : 0.24, ease: motionTokens.ease.enter }}
            className="flex h-9 w-full origin-right items-center gap-2 rounded-[14px] border border-accent bg-surface px-3 rtl:origin-left"
          >
            <Search aria-hidden className="size-4 shrink-0 text-muted" />
            <label className="sr-only" htmlFor={`${uid}-search`}>
              {labels.searchMemories}
            </label>
            <input
              ref={inputRef}
              id={`${uid}-search`}
              value={query}
              onChange={(e) => onQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Escape") {
                  e.preventDefault();
                  onCloseSearch();
                }
              }}
              placeholder={labels.searchMemories}
              className="min-w-0 flex-1 bg-transparent text-[13px] text-foreground outline-none placeholder:text-muted"
            />
            <button
              type="button"
              aria-label={labels.closeSearch}
              onClick={onCloseSearch}
              className="flex size-6 shrink-0 items-center justify-center rounded-full text-muted transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-accent"
            >
              <X aria-hidden className="size-4" />
            </button>
          </motion.div>
        ) : (
          <motion.div
            key="pills"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduced ? 0 : 0.16 }}
            className="flex w-full items-center gap-2"
          >
            <div
              className="flex min-w-0 items-center gap-0.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
              role="group"
              aria-label={labels.title}
            >
              {options.map((option, index) => {
                const selected = filter === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    data-pill={`${uid}-${option.id}`}
                    data-selected-pill={selected || undefined}
                    aria-pressed={selected}
                    tabIndex={selected ? 0 : -1}
                    onClick={() => onFilter(option.id)}
                    onKeyDown={(e) => onPillKey(e, index)}
                    className={`relative h-8 shrink-0 rounded-[14px] border px-3 text-[13px] @max-[440px]:px-2 transition-colors focus-visible:outline-2 focus-visible:outline-accent ${
                      selected
                        ? "border-[color-mix(in_oklab,var(--accent)_28%,transparent)] text-accent"
                        : "border-border-subtle text-secondary hover:bg-surface-muted hover:text-foreground"
                    }`}
                  >
                    {selected ? (
                      <motion.span
                        layoutId={`${uid}-pill-bg`}
                        aria-hidden
                        className="absolute inset-0 rounded-[14px] bg-[color-mix(in_oklab,var(--accent)_9%,transparent)]"
                        transition={pickTransition(reduced, {
                          type: "spring",
                          stiffness: 440,
                          damping: 38,
                          mass: 0.9,
                        })}
                      />
                    ) : null}
                    <span className="relative">{option.label}</span>
                  </button>
                );
              })}
            </div>
            <button
              ref={searchBtnRef}
              type="button"
              aria-label={labels.searchMemories}
              onClick={onOpenSearch}
              className="ms-auto flex size-8 shrink-0 items-center justify-center rounded-[13px] border border-border-subtle text-secondary transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-accent"
            >
              <Search aria-hidden className="size-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function CapturePill({
  captured,
  savedTo,
  groupLabel,
  labels,
  onFile,
}: {
  captured: CapturedMemory | null;
  savedTo: string | null;
  groupLabel: (id: MemoryGroupId) => string;
  labels: AgentMemoryLabels;
  onFile: () => void;
}) {
  const reduced = useReducedMotion();
  const show = captured != null || savedTo != null;
  return (
    <AnimatePresence initial={false}>
      {show ? (
        <motion.div
          key="capture"
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={pickTransition(reduced, motionTokens.spring.smooth)}
          className="overflow-hidden"
        >
          <div className="px-4 pt-2.5">
            {savedTo ? (
              <span className="inline-flex h-8 min-w-[min(268px,100%)] max-w-full items-center gap-2 rounded-[13px] border border-border-subtle bg-surface px-3 text-[13px] font-medium text-success">
                <Check aria-hidden className="size-4 shrink-0" />
                <span className="truncate">{savedTo}</span>
              </span>
            ) : captured ? (
              <button
                type="button"
                onClick={onFile}
                aria-label={`${labels.memoryUpdated}. ${captured.note}. ${fill(labels.fileItIn, {
                  group: groupLabel(captured.memory.group),
                })}`}
                className="flex h-8 max-w-full items-center gap-2 rounded-[13px] border border-border-subtle bg-surface px-3 text-[13px] font-medium text-foreground transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-accent"
              >
                <BookmarkPlusGlyph className="size-4 shrink-0 text-foreground" />
                <span className="shrink-0">{labels.memoryUpdated}</span>
                <span className="truncate font-normal text-muted @max-[440px]:hidden">
                  <bdi>{captured.note}</bdi>
                </span>
                <ArrowDown aria-hidden className="size-3.5 shrink-0 text-muted" />
              </button>
            ) : null}
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
