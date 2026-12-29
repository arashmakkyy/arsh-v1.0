import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ChevronDown, CircleAlert, Globe, LoaderCircle, RotateCw, SearchX } from "lucide-react";
import type { ReactNode } from "react";
import type { SourceCardsLabels } from "./types";

export function RollingNumber({ value }: { value: number }) {
  const reduced = useReducedMotion();
  return (
    <span className="relative inline-grid overflow-hidden align-baseline tabular-nums" style={{ minWidth: `${String(value).length}ch` }}>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={value}
          initial={reduced ? { opacity: 0 } : { y: 5, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={reduced ? { opacity: 0 } : { y: -5, opacity: 0 }}
          transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
          className="col-start-1 row-start-1"
        >
          {value}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

function ShimmerText({ children }: { children: ReactNode }) {
  return (
    <span className="bg-[linear-gradient(100deg,var(--text-secondary)_35%,var(--text-muted)_50%,var(--text-secondary)_65%)] bg-[length:220%_100%] bg-clip-text text-transparent motion-safe:animate-[sc-shimmer_1.6s_linear_infinite]">
      <style>{"@keyframes sc-shimmer{from{background-position:120% 0}to{background-position:-120% 0}}"}</style>
      {children}
    </span>
  );
}

export interface StatusLineProps {
  status: "searching" | "done" | "error";
  count: number;
  total?: number;
  query?: string;
  duration?: number;
  error?: string;
  labels: SourceCardsLabels;
  action?: ReactNode;
}

export function StatusLine({ status, count, total, query, duration, error, labels, action }: StatusLineProps) {
  const empty = status === "done" && count === 0;
  const icon =
    status === "searching" ? <LoaderCircle size={14} className="shrink-0 animate-spin text-secondary motion-reduce:animate-none" aria-hidden />
    : status === "error" ? <CircleAlert size={14} className="shrink-0 text-danger" aria-hidden />
    : empty ? <SearchX size={14} className="shrink-0 text-secondary" aria-hidden />
    : <Globe size={14} className="shrink-0 text-secondary" aria-hidden />;
  return (
    <div className="flex h-7 items-center gap-3">
      <div className="flex min-w-0 flex-1 items-center gap-2 text-[13px] leading-5 text-secondary">
        {icon}
        <span dir="auto" className="min-w-0 truncate">
          {status === "searching" ? (
            <>
              <ShimmerText>{labels.searching}</ShimmerText>{" "}
              <span className="text-foreground"><RollingNumber value={count} /></span>
              {total !== undefined && <span> {labels.of} <span className="tabular-nums">{total}</span></span>}
              {query && <span className="text-muted"> · <bdi dir="ltr">{query}</bdi></span>}
            </>
          ) : status === "error" ? (
            <>
              <span className="text-foreground">{labels.searchFailed}</span>
              {error && <span className="text-muted"> · <bdi dir="ltr">{error}</bdi></span>}
            </>
          ) : empty ? (
            <>
              <span className="text-foreground">{labels.noSources}</span>
              {query && <span className="text-muted"> · <bdi dir="ltr">{query}</bdi></span>}
            </>
          ) : (
            <>
              <span className="text-foreground">
                <RollingNumber value={count} /> {count === 1 ? labels.source : labels.sources}
              </span>
              {duration !== undefined && (
                <span className="text-muted"> · <span className="tabular-nums">{(duration / 1000).toFixed(1)}s</span></span>
              )}
            </>
          )}
        </span>
      </div>
      {action}
    </div>
  );
}

export function ActionButton({ onClick, children, expanded }: { onClick: () => void; children: ReactNode; expanded?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-expanded={expanded}
      className="flex h-7 shrink-0 items-center gap-1.5 rounded-[13px] border border-transparent ps-2.5 pe-3 text-xs font-medium leading-[17px] text-secondary transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
    >
      {children}
    </button>
  );
}

export function RetryButton({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex h-7 shrink-0 items-center gap-1.5 rounded-full border border-border-subtle bg-surface ps-2.5 pe-3 text-xs font-medium leading-[17px] text-foreground transition-colors hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
    >
      <RotateCw size={13} aria-hidden />
      {children}
    </button>
  );
}

export function ToggleIcon({ expanded }: { expanded: boolean }) {
  return (
    <ChevronDown
      size={14}
      aria-hidden
      className={`text-muted transition-transform duration-200 ${expanded ? "rotate-180" : ""}`}
    />
  );
}

