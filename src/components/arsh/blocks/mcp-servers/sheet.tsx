import { useEffect, useRef } from "react";
import { ArrowLeft, ChevronRight, Search, X } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { BrandMark } from "./marks";
import { motionTokens, pickTransition } from "./motion";
import { SecondaryButton } from "./parts";
import type { McpDirectoryEntry } from "./types";
import { AuthorizeStep, DiscoverStep } from "./steps";

export type SheetStep =
  | { kind: "directory" }
  | { kind: "authorize"; entry: McpDirectoryEntry; reconnect?: boolean }
  | {
      kind: "discover"; entry: McpDirectoryEntry; revealed: number;
      done: boolean; error?: string;
    };

export interface SheetProps {
  step: SheetStep;
  directory: McpDirectoryEntry[];
  addedIds: Set<string>;
  query: string;
  url: string;
  clientName: string;
  account: { name: string; email: string; avatar?: string };
  onQuery: (q: string) => void;
  onUrl: (u: string) => void;
  onPick: (entry: McpDirectoryEntry) => void;
  onConnectUrl: () => void;
  onBack: () => void;
  onClose: () => void;
  onAuthorize: () => void;
  onConfirmAdd: () => void;
  onRetryDiscover: () => void;
}

const iconBtn =
  "grid size-8 cursor-pointer place-items-center rounded-[10px] text-secondary outline-none transition-colors hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-accent";

export function SheetView(p: SheetProps) {
  const reduced = useReducedMotion();
  const searchRef = useRef<HTMLInputElement>(null);
  const title =
    p.step.kind === "directory"
      ? "Add a server"
      : p.step.kind === "authorize"
        ? `Sign in to ${p.step.entry.name}`
        : p.step.entry.name;

  useEffect(() => {
    if (p.step.kind === "directory") searchRef.current?.focus();
  }, [p.step.kind]);

  return (
    <>
      <motion.div
        aria-hidden="true" onClick={p.onClose}
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        transition={pickTransition(reduced, { duration: 0.18 })}
        className="absolute inset-0 z-10 bg-foreground/15"
      />
      <motion.div
        role="dialog" aria-modal="true" aria-label={title}
        initial={reduced ? { opacity: 0 } : { y: "100%" }}
        animate={reduced ? { opacity: 1 } : { y: 0 }}
        exit={reduced ? { opacity: 0 } : { y: "100%" }}
        transition={pickTransition(reduced, motionTokens.spring.gentle)}
        className="absolute inset-x-0 bottom-0 z-20 flex h-[421.8px] max-h-full flex-col overflow-hidden rounded-t-[20px] border border-border bg-surface shadow-[0_16px_36px_-10px_oklch(0%_0_0/0.16),0_2px_8px_oklch(0%_0_0/0.05)]"
        onKeyDown={(e) => {
          if (e.key === "Escape") { e.stopPropagation(); p.onClose(); }
          if (e.key !== "Tab") return;
          const items = e.currentTarget.querySelectorAll<HTMLElement>(
            'button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])',
          );
          if (!items.length) return;
          const first = items[0]!; const last = items[items.length - 1]!;
          if (e.shiftKey && document.activeElement === first) {
            e.preventDefault(); last.focus();
          } else if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault(); first.focus();
          }
        }}
      >
        <div className="flex h-14 shrink-0 items-center gap-2 px-3 py-2.5">
          <span className="grid w-9 shrink-0 place-items-center">
            {p.step.kind !== "directory" && (
              <button type="button" aria-label="Back to the directory"
                onClick={p.onBack} className={iconBtn}>
                <ArrowLeft size={16} strokeWidth={1.5} className="rtl:-scale-x-100" />
              </button>
            )}
          </span>
          <h3 className="flex-1 text-center font-[family-name:var(--font-display)] text-[14px] leading-[15.4px] font-medium tracking-[-0.42px]">
            {title}
          </h3>
          <span className="grid w-9 shrink-0 place-items-center">
            <button type="button" aria-label="Close" onClick={p.onClose}
              className={iconBtn}>
              <X size={16} strokeWidth={1.5} />
            </button>
          </span>
        </div>
        <div className="min-h-0 flex-1 border-t border-border-subtle">
          {p.step.kind === "directory" && (
            <DirectoryStep {...p} searchRef={searchRef} />
          )}
          {p.step.kind === "authorize" && <AuthorizeStep {...p} step={p.step} />}
          {p.step.kind === "discover" && <DiscoverStep {...p} step={p.step} />}
        </div>
      </motion.div>
    </>
  );
}

function DirectoryStep(p: SheetProps & { searchRef: React.RefObject<HTMLInputElement | null> }) {
  const q = p.query.trim().toLowerCase();
  const entries = p.directory.filter(
    (e) => !q || `${e.name} ${e.description}`.toLowerCase().includes(q),
  );
  return (
    <div className="flex h-full flex-col">
      <div className="min-h-0 flex-1 overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      <div className="px-4 pt-3.5">
        <div className="flex h-[38px] items-center gap-2 rounded-[14px] border border-border bg-surface px-3 transition-colors focus-within:border-accent">
          <Search size={16} strokeWidth={1.5} className="shrink-0 text-accent" />
          <input
            ref={p.searchRef} value={p.query} aria-label="Search servers"
            placeholder="Search servers"
            onChange={(e) => p.onQuery(e.target.value)}
            className="min-w-0 flex-1 bg-transparent text-[13px] leading-[18.85px] outline-none placeholder:text-muted"
          />
          {p.query && (
            <button type="button" aria-label="Clear search"
              onClick={() => p.onQuery("")} className={iconBtn}>
              <X size={14} strokeWidth={1.5} />
            </button>
          )}
        </div>
      </div>
      <ul aria-label="Server directory"
        className="mt-2 flex flex-col gap-[2px] px-2.5 pb-4">
        {entries.map((e) => {
          const added = p.addedIds.has(e.id);
          return (
            <li key={e.id}>
              <button
                type="button" disabled={added} onClick={() => p.onPick(e)}
                aria-label={`${e.name}, ${e.description}`}
                className="flex h-14 w-full cursor-pointer items-center gap-3 rounded-[14px] px-[9px] py-2 text-start outline-none transition-colors hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-accent disabled:cursor-default disabled:opacity-60"
              >
                <BrandMark brand={e.brand} name={e.name} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13px] leading-[18.85px] font-medium">
                    {e.name}
                  </span>
                  <span className="block truncate text-[12px] leading-[17.4px] text-muted">
                    {e.description}
                  </span>
                </span>
                <span className="flex shrink-0 items-center gap-1 text-[12px] leading-[17.4px] text-muted">
                  {added ? "Added" : e.transport === "remote" ? "Remote" : "Local"}
                  {!added && (
                    <ChevronRight size={14} strokeWidth={1.5}
                      className="rtl:-scale-x-100" />
                  )}
                </span>
              </button>
            </li>
          );
        })}
        {entries.length === 0 && (
          <li className="px-2.5 py-6 text-center text-[13px] text-muted">
            No servers match “{p.query}”.
          </li>
        )}
      </ul>
      </div>
      <form
        className="shrink-0 border-t border-border-subtle px-4 pt-3 pb-3.5"
        onSubmit={(e) => { e.preventDefault(); p.onConnectUrl(); }}
      >
        <p className="text-[13px] leading-[18.85px] text-secondary">
          Or connect by URL
        </p>
        <div className="mt-2 flex gap-2">
          <input
            value={p.url} aria-label="Server URL" dir="ltr"
            placeholder="https://mcp.example.com/mcp"
            onChange={(e) => p.onUrl(e.target.value)}
            className="h-[38px] min-w-0 flex-1 rounded-[14px] border border-border bg-surface px-3 text-[13px] outline-none placeholder:text-muted focus:border-accent"
          />
          <SecondaryButton type="submit" className="h-[38px] rounded-[14px] px-4">
            Connect
          </SecondaryButton>
        </div>
      </form>
    </div>
  );
}

