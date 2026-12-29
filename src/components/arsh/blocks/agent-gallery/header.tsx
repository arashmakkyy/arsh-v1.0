import { LayoutGroup, motion, useReducedMotion } from "motion/react";
import { Search, X } from "lucide-react";
import type { AgentGalleryLabels } from "./types";

interface HeaderProps {
  title: string;
  description?: string;
  query: string;
  labels: AgentGalleryLabels;
  onQuery: (q: string) => void;
}

export function GalleryHeader({ title, description, query, labels, onQuery }: HeaderProps) {
  return (
  <header className="flex items-start justify-between gap-4 @max-[560px]:flex-col @max-[560px]:gap-3">
    <div className="min-w-0">
      <h2 dir="auto" className="text-[15px] leading-[16.5px] font-medium">{title}</h2>
      {description ? (
        <p dir="auto" className="mt-1 text-[13px] leading-[18px] text-secondary">{description}</p>
      ) : null}
    </div>
    <div className="relative w-[232px] shrink-0 @max-[560px]:w-full">
      <Search size={14} strokeWidth={1.5} className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-muted" />
      <input
        value={query}
        aria-label={labels.searchLabel}
        placeholder={labels.searchPlaceholder}
        onChange={(e) => onQuery(e.target.value)}
        onKeyDown={(e) => { if (e.key === "Escape") onQuery(""); }}
        className="h-8 w-full rounded-[14px] border border-border-subtle bg-background px-9 text-[13px] leading-[18px] text-foreground outline-none placeholder:text-muted focus-visible:border-accent @max-[560px]:text-base"
      />
      {query ? (
        <button
          type="button"
          aria-label={labels.clearSearch}
          onClick={() => onQuery("")}
          className="absolute end-0 top-0 flex h-8 w-8 cursor-pointer items-center justify-center rounded-[14px] text-secondary hover:text-foreground focus-visible:outline-2 focus-visible:outline-accent"
        >
          <X size={14} strokeWidth={1.5} />
        </button>
      ) : null}
    </div>
  </header>
  );
}

interface ChipsProps {
  categories: string[];
  category: string;
  title: string;
  onSelect: (c: string) => void;
}

export function CategoryChips({ categories, category, title, onSelect }: ChipsProps) {
  const reduced = useReducedMotion();
  return (
  <LayoutGroup>
    <div className="-my-1 overflow-x-auto py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      <div role="radiogroup" aria-label={title} className="flex w-max gap-1">
        {categories.map((c, i) => {
          const selected = c === category;
          return (
            <button
              key={c}
              type="button"
              role="radio"
              aria-checked={selected}
              tabIndex={selected ? 0 : -1}
              onClick={() => onSelect(c)}
              onKeyDown={(e) => {
                const rtl = document.documentElement.dir === "rtl";
                let next: number | null = null;
                if (e.key === "Home") next = 0;
                else if (e.key === "End") next = categories.length - 1;
                else if (e.key === "ArrowRight") next = i + (rtl ? -1 : 1);
                else if (e.key === "ArrowLeft") next = i + (rtl ? 1 : -1);
                if (next === null) return;
                e.preventDefault();
                const idx = (next + categories.length) % categories.length;
                const target = categories[idx];
                    if (target) onSelect(target);
                const group = e.currentTarget.parentElement;
                requestAnimationFrame(() =>
                  group?.querySelectorAll<HTMLElement>("[role=radio]")[idx]?.focus());
              }}
              className={`relative h-8 cursor-pointer rounded-[14px] border px-3 text-xs leading-[18px] whitespace-nowrap transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent @max-[560px]:px-1.5 ${
                selected
                  ? "border-transparent text-accent dark:text-[oklch(from_var(--accent)_calc(max(l,min(l+0.08,0.63)))_c_h)]"
                  : "border-border-subtle text-secondary hover:text-foreground"
              }`}
            >
              {selected ? (
                <motion.span
                  layoutId="agent-gallery-chip"
                  transition={reduced ? { duration: 0 } : { type: "spring", visualDuration: 0.24, bounce: 0 }}
                  className="absolute inset-0 rounded-[14px] border border-[color-mix(in_oklab,var(--accent)_22%,transparent)] bg-[color-mix(in_oklab,var(--accent)_8%,var(--surface))]"
                />
              ) : null}
              <span className="relative">{c}</span>
            </button>
          );
        })}
      </div>
    </div>
  </LayoutGroup>
  );
}
