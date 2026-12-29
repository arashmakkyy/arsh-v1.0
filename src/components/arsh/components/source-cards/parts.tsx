import { ArrowUpRight } from "lucide-react";
import { useLayoutEffect, useRef, useState } from "react";
import { SourceMark } from "./marks";
import { RollingNumber } from "./status";
import { domainOf, hostOf, prettyUrl, siteNameOf, type SourceCardsLabels, type SourceCardsSource } from "./types";

const cardClass =
  "flex h-[84px] w-full flex-col gap-1 rounded-[14px] border bg-surface p-3 text-start transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus [@container(max-width:539px)]:p-2.5";

export function NumberChip({ n, highlighted }: { n: number; highlighted?: boolean }) {
  return (
    <span
      aria-hidden
      className={`grid h-[18px] min-w-[18px] shrink-0 place-items-center rounded-lg px-[5px] text-xs font-medium leading-[18px] tabular-nums ${
        highlighted ? "bg-(--sc-accent-soft) text-(--sc-accent)" : "bg-surface-muted text-secondary"
      }`}
    >
      {n}
    </span>
  );
}

export interface CardProps {
  source: SourceCardsSource;
  n: number;
  highlighted: boolean;
  previewOpen: boolean;
  previewId: string;
  onHover: (open: boolean) => void;
  onClick?: () => void;
  href?: string;
}

export function SourceCard({ source, n, highlighted, previewOpen, previewId, onHover, onClick, href }: CardProps) {
  const inner = (
    <>
      <span className="-me-1 flex h-[18px] items-center gap-2">
        <SourceMark source={source} size={14} />
        <span className="min-w-0 flex-1 truncate text-xs leading-[18px] text-muted">
          <bdi dir="ltr">{domainOf(source.url)}</bdi>
        </span>
        <NumberChip n={n} highlighted={highlighted} />
      </span>
      <span className="line-clamp-2 text-xs leading-[18px] text-foreground">
        <bdi dir="ltr">{source.title}</bdi>
      </span>
    </>
  );
  const cls = `${cardClass} ${highlighted ? "border-(--sc-accent) bg-(--sc-accent-soft)" : "border-border-subtle hover:bg-[color-mix(in_oklch,var(--surface-muted)_55%,var(--surface))]"}`;
  const handlers = {
    onMouseEnter: () => onHover(true),
    onMouseLeave: () => onHover(false),
    onFocus: () => onHover(true),
    onBlur: () => onHover(false),
  };
  const aria = `${n}. ${source.title}, ${hostOf(source.url)}${href ? ", opens in a new tab" : ""}`;
  if (href) {
    return (
      <a href={href} target="_blank" rel="noreferrer" aria-label={aria} aria-describedby={previewOpen ? previewId : undefined} className={cls} {...handlers}>
        {inner}
      </a>
    );
  }
  return (
    <button type="button" onClick={onClick} aria-label={aria} aria-describedby={previewOpen ? previewId : undefined} className={cls} {...handlers}>
      {inner}
    </button>
  );
}

export function StackCard({ overflow, labels, onClick }: { overflow: SourceCardsSource[]; labels: SourceCardsLabels; onClick: () => void }) {
  const names = overflow.map(siteNameOf).join(", ");
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`Show ${overflow.length} more sources: ${names}`}
      className={`${cardClass} border-border-subtle hover:bg-[color-mix(in_oklch,var(--surface-muted)_55%,var(--surface))]`}
    >
      <span className="flex h-[18px] items-center">
        {overflow.slice(0, 3).map((s, i) => (
          <span
            key={`${s.id ?? s.url}-${i}`}
            aria-hidden
            className="grid size-5 shrink-0 place-items-center rounded-full bg-surface shadow-[0_0_0_2px_var(--surface),inset_0_0_0_1px_var(--border-subtle)]"
            style={{ marginInlineStart: i === 0 ? 0 : -5, zIndex: 3 - i }}
          >
            <SourceMark source={s} size={12} />
          </span>
        ))}
      </span>
      <span className="flex flex-col">
        <bdi dir="ltr" className="text-xs leading-[18px] text-foreground">
          +<RollingNumber value={overflow.length} /> {labels.more}
        </bdi>
        <span dir="ltr" className="truncate text-start text-xs leading-[18px] text-muted [@container(max-width:539px)]:hidden">
          {names}
        </span>
      </span>
    </button>
  );
}

export function SkeletonCard({ stack = false }: { stack?: boolean }) {
  const bar = "rounded-full bg-surface-muted motion-safe:animate-pulse";
  return (
    <div aria-hidden className={`${cardClass} border-border-subtle`}>
      {stack ? (
        <span className={`${bar} h-[18px] w-[52px]`} />
      ) : (
        <span className="flex h-[18px] items-center gap-2">
          <span className={`${bar} size-3.5 shrink-0`} />
          <span className={`${bar} h-2 w-11`} />
        </span>
      )}
      <span className={`${bar} mt-[5px] h-2 w-[92%]`} />
      <span className={`${bar} mt-[10px] h-2 w-[64%]`} />
    </div>
  );
}

export function Preview({ source, id }: { source: SourceCardsSource; id: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [shift, setShift] = useState(0);
  const [below, setBelow] = useState(false);
  useLayoutEffect(() => {
    const el = ref.current;
    const slot = el?.parentElement;
    if (!el || !slot) return;
    const r = slot.getBoundingClientRect();
    const w = 304;
    const overflowEnd = r.left + w - (window.innerWidth - 16);
    const rtl = getComputedStyle(slot).direction === "rtl";
    setShift(overflowEnd > 0 ? (rtl ? overflowEnd : -overflowEnd) : 0);
    setBelow(r.top < 200);
  }, []);
  return (
    <div
      ref={ref}
      id={id}
      role="tooltip"
      style={{ transform: `translateX(${shift}px)` }}
      className={`absolute start-0 z-20 flex w-[304px] max-w-[calc(100vw-32px)] flex-col gap-1 rounded-2xl border border-border-subtle bg-surface px-4 py-3 shadow-[0_12px_32px_rgb(0_0_0/0.10),0_2px_8px_rgb(0_0_0/0.06)] ${below ? "top-full mt-2" : "bottom-full mb-2"}`}
    >
      <span className="flex h-[18px] items-center gap-2">
        <SourceMark source={source} size={16} />
        <span className="min-w-0 flex-1 truncate text-xs font-medium leading-[18px] text-foreground">
          <bdi dir="ltr">{siteNameOf(source)}</bdi>
        </span>
        {source.published && (
          <span className="shrink-0 text-xs leading-[18px] text-muted">
            <bdi dir="ltr">{source.published}</bdi>
          </span>
        )}
      </span>
      <span className="text-[13px] font-medium leading-5 text-foreground">
        <bdi dir="ltr">{source.title}</bdi>
      </span>
      {source.snippet && (
        <span className="line-clamp-4 text-xs leading-[18px] text-secondary">
          <bdi dir="ltr">{source.snippet}</bdi>
        </span>
      )}
      <span className="flex items-center gap-1 truncate text-xs leading-[18px] text-muted">
        <bdi dir="ltr" className="truncate">{prettyUrl(source.url)}</bdi>
        <ArrowUpRight size={12} aria-hidden className="shrink-0 rtl:-scale-x-100" />
      </span>
    </div>
  );
}
