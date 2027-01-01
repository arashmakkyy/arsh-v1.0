import { useMemo, useRef, useState } from "react";
import * as Popover from "@radix-ui/react-popover";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Search } from "lucide-react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";
import { AppMark, PlusGlyph } from "./marks";
import { appName, type AiWorkflowLabels, type WorkflowCatalogItem } from "./types";

interface Props {
  catalog: WorkflowCatalogItem[];
  label: string;
  labels: AiWorkflowLabels;
  disabled?: boolean;
  onAdd: (item: WorkflowCatalogItem) => void;
}

export function AddStepMenu({ catalog, label, labels, disabled, onAdd }: Props) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [highlight, setHighlight] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const reduced = useReducedMotion();
  const items = useMemo(
    () => catalog.filter((c) => c.kind !== "trigger"),
    [catalog],
  );
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter((c) =>
      `${c.title} ${appName(c.app)} ${c.detail ?? ""}`.toLowerCase().includes(q),
    );
  }, [items, query]);

  const choose = (item: WorkflowCatalogItem) => {
    onAdd(item);
    setOpen(false);
    setQuery("");
    setHighlight(-1);
  };

  return (
    <Popover.Root open={open} onOpenChange={(next) => { setOpen(next); if (next) setHighlight(-1); }}>
      <Popover.Trigger asChild>
        <button
          type="button"
          disabled={disabled}
          className="inline-flex h-8 shrink-0 items-center gap-2 whitespace-nowrap rounded-[13px] px-3 text-[13px] font-medium text-secondary transition-colors hover:bg-surface-muted hover:text-foreground data-[state=open]:bg-surface-muted data-[state=open]:text-foreground max-[480px]:h-11 focus-visible:outline-2 focus-visible:outline-focus disabled:pointer-events-none disabled:opacity-50"
        >
          <PlusGlyph size={14} />
          {label}
        </button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          side="top"
          align="end"
          sideOffset={6}
          collisionPadding={12}
          onOpenAutoFocus={(e) => { e.preventDefault(); inputRef.current?.focus(); }}
          className="z-50 w-[min(302px,calc(100vw-24px))] overflow-hidden rounded-2xl border border-border bg-surface-raised shadow-[var(--shadow-floating)] outline-none"
        >
          <AnimatePresence>
            {open ? (
              <motion.div
                initial={{ opacity: 0, y: reduced ? 0 : 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={pickTransition(reduced, { duration: 0.16, ease: motionTokens.ease.enter })}
              >
                <div className="flex items-center gap-2 border-b border-border-subtle px-3">
                  <Search aria-hidden size={14} strokeWidth={1.5} className="shrink-0 text-muted" />
                  <input
                    ref={inputRef}
                    value={query}
                    onChange={(e) => { setQuery(e.target.value); setHighlight(-1); }}
                    onKeyDown={(e) => {
                      if (e.key === "ArrowDown") { e.preventDefault(); setHighlight((h) => Math.min(h + 1, filtered.length - 1)); }
                      else if (e.key === "ArrowUp") { e.preventDefault(); setHighlight((h) => Math.max(h - 1, 0)); }
                      else if (e.key === "Enter") { const item = filtered[highlight]; if (item) choose(item); }
                      else if (!query && /^[1-9]$/.test(e.key)) {
                        const item = items[Number(e.key) - 1];
                        if (item) choose(item);
                      }
                    }}
                    placeholder={labels.searchApps}
                    aria-label={labels.searchApps}
                    role="combobox"
                    aria-expanded={open}
                    aria-controls="ai-workflow-menu-list"
                    aria-activedescendant={filtered[highlight] ? `ai-workflow-option-${highlight}` : undefined}
                    className="h-[39px] w-full bg-transparent text-[12px] text-foreground outline-none placeholder:text-muted"
                  />
                </div>
                <ul id="ai-workflow-menu-list" role="listbox" aria-label={labels.addStep} className="max-h-[264px] overflow-y-auto p-1.5">
                  {filtered.length === 0 ? (
                    <li className="px-2 py-3 text-[12px] text-muted">{labels.noResults}</li>
                  ) : filtered.map((item, i) => (
                    <li
                      key={`${item.title}-${i}`}
                      id={`ai-workflow-option-${i}`}
                      role="option"
                      aria-selected={i === highlight}
                      onMouseEnter={() => setHighlight(i)}
                      onClick={() => choose(item)}
                      className={`flex h-8 cursor-pointer items-center gap-2.5 rounded-[10px] px-2 text-[12px] text-foreground ${i === highlight ? "bg-surface-muted" : ""}`}
                    >
                      <AppMark app={item.app} />
                      <span className="min-w-0 flex-1 truncate">{item.title}</span>
                      {!query ? (
                        <kbd className="flex size-[18px] shrink-0 items-center justify-center rounded-full border border-border text-[10px] text-muted">
                          {items.indexOf(item) + 1}
                        </kbd>
                      ) : null}
                    </li>
                  ))}
                </ul>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
