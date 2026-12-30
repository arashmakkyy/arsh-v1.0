import { AnimatePresence, motion } from "motion/react";
import { Plus } from "lucide-react";
import { Composer } from "./composer";
import { ACCENT_BG, ACCENT_TEXT, RollNumber, primaryBtn } from "./parts";
import { RequestRow, SkeletonRow } from "./row";
import { cn } from "./cn";
import { motionTokens, pickTransition } from "./motion";
import { useFeatureVoting } from "./use-feature-voting";
import type { FeatureSort, FeatureVotingProps } from "./types";

const SORTS: Array<{ value: FeatureSort; label: string }> = [
  { value: "top", label: "Top" },
  { value: "new", label: "New" },
  { value: "trending", label: "Trending" },
];

export function FeatureVoting(props: FeatureVotingProps) {
  const {
    title = "Feature requests",
    description = "Vote on what we build next. We read every request.",
    onOpenRequest,
    currentUser = { name: "Nathan Cole" },
    loading = false,
    disabled = false,
    className,
  } = props;
  const fv = useFeatureVoting(props);
  const { reduced } = fv;

  return (
    <div ref={fv.rootRef} className={cn("@container w-full max-w-[640px] text-[13px]", className)}>
      <section className="rounded-[20px] border border-border bg-surface p-5 text-foreground @max-[440px]:rounded-none @max-[440px]:border-0 @max-[440px]:bg-transparent @max-[440px]:p-4">
        <header className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h2 className="font-[family-name:var(--font-display)] text-[15px] font-medium leading-[16.5px] tracking-[-0.01em]">
              <bdi dir="auto">{title}</bdi>
            </h2>
            <p className="truncate text-xs leading-5 text-muted">
              <bdi dir="auto">{description}</bdi>
            </p>
          </div>
          <button
            ref={fv.suggestRef}
            type="button"
            disabled={disabled}
            aria-expanded={fv.composerOpen}
            onClick={() => (fv.composerOpen ? fv.closeComposer() : fv.setComposerOpen(true))}
            className={primaryBtn}
            style={{ backgroundColor: ACCENT_BG }}
          >
            <Plus size={16} strokeWidth={1.5} aria-hidden="true" />
            <span>
              Suggest<span className="@max-[440px]:hidden"> a feature</span>
            </span>
          </button>
        </header>

        <AnimatePresence initial={false}>
          {fv.composerOpen && (
            <motion.div
              key="composer"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={pickTransition(reduced, {
                duration: 0.28,
                ease: motionTokens.ease.standard,
              })}
              className="overflow-hidden"
            >
              <Composer
                similar={fv.similar}
                query={fv.query}
                onQueryChange={fv.setQuery}
                onVoteSimilar={fv.toggleVote}
                onCancel={fv.closeComposer}
                onPost={fv.post}
                posting={fv.posting}
                error={fv.postError}
              />
            </motion.div>
          )}
        </AnimatePresence>

        <div className="mt-4 flex h-[38px] items-center justify-between gap-4">
          <div
            role="radiogroup"
            aria-label="Sort requests"
            className="rounded-[14px] border border-border bg-surface-muted"
            onKeyDown={(e) => {
              if (!["ArrowRight", "ArrowLeft", "ArrowDown", "ArrowUp"].includes(e.key)) return;
              e.preventDefault();
              const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
              const forward = e.key === "ArrowDown" || (e.key === "ArrowRight") !== rtl;
              const index = SORTS.findIndex((s) => s.value === fv.sort);
              const next = SORTS[(index + (forward ? 1 : -1) + SORTS.length) % SORTS.length] ?? SORTS[0];
              if (!next) return;
              fv.applySort(next.value);
              e.currentTarget
                .querySelector<HTMLButtonElement>(`[data-sort="${next.value}"]`)
                ?.focus();
            }}
          >
            <div className="flex p-[3px]">
              {SORTS.map((s) => {
                const selected = fv.sort === s.value;
                return (
                  <button
                    key={s.value}
                    type="button"
                    role="radio"
                    data-sort={s.value}
                    aria-checked={selected}
                    tabIndex={selected ? 0 : -1}
                    onClick={() => fv.applySort(s.value)}
                    className={cn(
                      "relative h-[30px] rounded-[10px] px-3 text-[13px] font-medium leading-[30px] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--focus-outline)]",
                      !selected && "text-muted transition-colors hover:text-foreground",
                    )}
                    style={selected ? { color: ACCENT_TEXT } : undefined}
                  >
                    {selected && (
                      <motion.span
                        layoutId="fv-sort-selection"
                        transition={pickTransition(reduced, motionTokens.spring.responsive)}
                        className="absolute inset-0 rounded-[10px] border border-border bg-surface"
                      />
                    )}
                    <span className="relative">
                      <bdi dir="ltr">{s.label}</bdi>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
          <span dir="ltr" className="flex items-center gap-1 text-xs leading-5 text-muted">
            <RollNumber value={fv.totalVotes} className="text-secondary" />
            <bdi dir="ltr">votes</bdi>
            <span className="sr-only">
              {fv.totalVotes.toLocaleString("en-US")} votes on {fv.requests.length} requests
            </span>
          </span>
        </div>

        <ul className="mt-3">
          {loading
            ? [0, 1, 2, 3].map((i) => <SkeletonRow key={i} />)
            : fv.ordered.map((request) => (
                <RequestRow
                  key={request.id}
                  request={request}
                  disabled={disabled}
                  washKey={fv.wash.id === request.id ? fv.wash.key : 0}
                  currentUser={currentUser}
                  onToggleVote={fv.toggleVote}
                  onOpenRequest={onOpenRequest}
                />
              ))}
        </ul>

        <footer className="border-t border-border-subtle pt-3 @max-[440px]:border-t-0">
          <AnimatePresence mode="wait" initial={false}>
            <motion.p
              key={fv.message}
              initial={{ opacity: 0, y: 2 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -2 }}
              transition={{ duration: reduced ? 0 : 0.18, ease: motionTokens.ease.standard }}
              className="truncate text-xs leading-5 text-muted"
            >
              <bdi dir="auto">{fv.message}</bdi>
            </motion.p>
          </AnimatePresence>
          <span aria-live="polite" className="sr-only">
            {fv.message}
          </span>
        </footer>
      </section>
    </div>
  );
}

export default FeatureVoting;
