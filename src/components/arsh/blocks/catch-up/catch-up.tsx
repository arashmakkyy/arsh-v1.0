import {
  CircleAlert,
  Package,
  Scale,
  Sparkles,
} from "lucide-react";
import { ACCENT_FILL, cn } from "./cn";
import { ItemRow } from "./item-row";
import { ModelMark, Segmented, SourceGrid } from "./parts";
import type { CatchUpItem, CatchUpProps, CatchUpSection } from "./types";
import { SECTION_ORDER } from "./types";
import { useCatchUp } from "./use-catch-up";
const SECTION_META: Record<
  CatchUpSection,
  { label: string; Icon: typeof CircleAlert; iconClass: string }
> = {
  "needs-you": {
    label: "Needs you",
    Icon: CircleAlert,
    iconClass: "text-accent",
  },
  decisions: { label: "Decisions made", Icon: Scale, iconClass: "text-muted" },
  shipped: { label: "Shipped", Icon: Package, iconClass: "text-muted" },
  fyi: { label: "FYI", Icon: Sparkles, iconClass: "text-muted" },
};
export function CatchUp(props: CatchUpProps) {
  const state = useCatchUp(props);
  const labels = props.labels ?? {};
  const model = props.model ?? { name: "Claude Haiku 5.5" };
  const rangeLabel =
    state.ranges.find((r) => r.value === state.range)?.label ?? state.range;
  const { phase, items, total } = state;
  const cleared = phase === "done";
  const showingDigest =
    phase === "streaming" || phase === "ready" || phase === "done";
  const initialCount = cleared ? state.totalCleared : items.length;
  const subtitle =
    phase === "reading"
      ? (labels.reading?.(total) ?? `Reading ${total} updates`)
      : cleared
        ? (labels.allCleared?.(initialCount, total) ??
          `All ${initialCount} cleared, from ${total} updates`)
        : showingDigest
          ? (labels.worthYourTime?.(items.length, total) ??
            `${items.length} worth your time, from ${total} updates`)
          : `${total} updates waiting`;
  const openItem = (item: CatchUpItem) => {
    if (props.onOpen) props.onOpen(item);
    else if (item.href) window.open(item.href, "_blank", "noopener");
    else
      state.setNotice(
        state.simulated
          ? "Simulated link — nothing was opened."
          : "No link for this item.",
      );
  };

  const markOne = (item: CatchUpItem) => {
    const remaining = items.filter((i) => i.id !== item.id);
    state.markRead([item.id]);
    window.setTimeout(() => {
      const next = remaining[0]
        ? document.querySelector<HTMLButtonElement>(
            `[data-mark-read="${remaining[0].id}"]`,
          )
        : document.querySelector<HTMLButtonElement>("[data-footer-action]");
      next?.focus();
    }, 230);
  };

  let wordOffset = 0;
  const wordStart = new Map<string, number>();
  for (const section of SECTION_ORDER) {
    for (const item of items.filter((i) => i.section === section)) {
      wordStart.set(item.id, wordOffset);
      wordOffset += item.text.split(/\s+/).length;
    }
  }

  return (
    <section
      ref={state.rootRef}
      aria-label={props.title ?? "Welcome back"}
      className={cn(
        "@container w-full max-w-[580px] overflow-hidden border-border-subtle bg-surface text-foreground max-[460px]:border-0 min-[461px]:rounded-[20px] min-[461px]:border",
        props.className,
      )}
    >
      <header className="flex flex-wrap items-start justify-between gap-x-4 gap-y-3 px-5 pt-5 @max-[440px]:px-8">
        <div className="min-w-0">
          <h2 className="font-[family-name:var(--font-display)] text-[15px] font-medium leading-[16.5px] tracking-[-0.005em]">
            <bdi>{props.title ?? "Welcome back"}</bdi>
          </h2>
          <p className="mt-[2px] text-xs leading-[18px] text-muted">
            <bdi>{subtitle}</bdi>
          </p>
        </div>
        <Segmented
          ranges={state.ranges}
          value={state.range}
          onChange={state.changeRange}
        />
      </header>

      <div className="px-5 pb-5 pt-4 @max-[440px]:px-8">
        {phase === "idle" || phase === "reading" ? (
          <SourceGrid
            counts={state.counts[state.range] ?? {}}
            readSources={state.readSources}
            reading={phase === "reading"}
            units={labels.sources ?? {}}
          />
        ) : phase === "error" ? (
          <p role="alert" className="text-[13px] leading-5 text-muted">
            <bdi>{state.error}</bdi>
          </p>
        ) : cleared ? (
          <div className="flex flex-col items-center py-6 text-center">
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="size-4 text-[oklch(0.62_0.16_150)]"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M4 12.5 9.5 18 20 6.5" />
            </svg>
            <p className="mt-2 text-[13px] font-medium leading-5">
              <bdi>{labels.allCaughtUp ?? "You’re all caught up"}</bdi>
            </p>
            <p className="mt-0.5 text-xs leading-[18px] text-muted">
              <bdi>
                {labels.nextDigest ??
                  "Your next digest is ready tomorrow at 09:00."}
              </bdi>
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-5">
            {SECTION_ORDER.map((section) => {
              const sectionItems = items.filter(
                (i) => i.section === section,
              );
              if (sectionItems.length === 0) return null;
              const meta = SECTION_META[section];
              const label = labels.sections?.[section] ?? meta.label;
              return (
                <section key={section} aria-label={`${label}, ${sectionItems.length}`}>
                  <h3 className="flex items-center gap-2 font-[family-name:var(--font-display)] text-xs font-medium leading-[13.2px] tracking-[-0.03em]">
                    <meta.Icon
                      aria-hidden="true"
                      className={cn("size-3.5", meta.iconClass)}
                    />
                    <bdi>{label}</bdi>
                    <span className="font-normal text-muted">
                      {sectionItems.length}
                    </span>
                  </h3>
                  <ul className="mt-1.5 flex flex-col">
                    {sectionItems.map((item) => (
                      <ItemRow
                        key={item.id}
                        item={item}
                        visibleWords={Math.max(
                          0,
                          Math.min(
                            item.text.split(/\s+/).length,
                            state.wordsShown - (wordStart.get(item.id) ?? 0),
                          ),
                        )}
                        leaving={state.leaving.includes(item.id)}
                        onOpen={() => openItem(item)}
                        onMarkRead={() => markOne(item)}
                        labels={{
                          open: labels.openItem ?? "Open",
                          markAsRead: labels.markAsRead ?? "Mark as read",
                        }}
                      />
                    ))}
                  </ul>
                </section>
              );
            })}
          </div>
        )}
      </div>

      <footer className="flex items-center justify-between gap-4 border-t border-border-subtle px-5 py-3.5 @max-[440px]:px-8">
        <span className="flex min-w-0 items-center gap-1.5 text-xs leading-4 text-muted">
          {model.mark ?? <ModelMark />}
          <bdi className="truncate">{model.name}</bdi>
        </span>
        {phase === "reading" || phase === "streaming" ? (
          <button
            type="button"
            data-footer-action
            onClick={state.stop}
            className="h-[38px] min-w-[168px] rounded-[14px] border border-border-subtle bg-surface px-4 text-[13px] font-medium leading-5 transition-colors hover:bg-surface-muted @max-[440px]:min-w-[140px]"
          >
            <bdi>{labels.stop ?? "Stop"}</bdi>
          </button>
        ) : phase === "ready" ? (
          <button
            type="button"
            data-footer-action
            onClick={() => state.markRead(items.map((i) => i.id))}
            className={cn(
              "h-[38px] min-w-[168px] rounded-[14px] px-4 text-[13px] font-medium leading-5 text-white transition-opacity hover:opacity-90 @max-[440px]:min-w-[140px]",
              ACCENT_FILL,
            )}
          >
            <bdi>{labels.markAllAsRead ?? "Mark all as read"}</bdi>
          </button>
        ) : (
          <button
            type="button"
            data-footer-action
            onClick={state.start}
            className={cn(
              "h-[38px] min-w-[168px] rounded-[14px] px-4 text-[13px] font-medium leading-5 transition-opacity hover:opacity-90 @max-[440px]:min-w-[140px]",
              cleared || phase === "error"
                ? "border border-border-subtle bg-surface text-foreground hover:bg-surface-muted"
                : cn(ACCENT_FILL, "text-white"),
            )}
          >
            <bdi>
              {cleared
                ? (labels.startOver ?? "Start over")
                : phase === "error"
                  ? (labels.tryAgain ?? "Try again")
                  : (labels.catchUpOn?.(rangeLabel) ??
                    `Catch up on ${rangeLabel}`)}
            </bdi>
          </button>
        )}
      </footer>
      <p aria-live="polite" className="sr-only">
        {state.notice}
      </p>
    </section>
  );
}
