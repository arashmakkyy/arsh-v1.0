import { motion } from "motion/react";
import { Check, Eye, LoaderCircle, RotateCcw, TriangleAlert, X } from "lucide-react";
import type { CodeSuggestionLabels, CodeSuggestionStatus } from "./types";

const BTN =
  "inline-flex h-9 flex-none items-center justify-center gap-1.5 rounded-[14px] px-3.5 text-[13px] font-medium leading-none transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent @max-[440px]:h-11 @max-[440px]:flex-1";
const GHOST = `${BTN} border border-border-subtle bg-surface hover:bg-surface-muted`;

export function Footer(p: {
  status: CodeSuggestionStatus;
  label: string;
  announce: string;
  labels: CodeSuggestionLabels;
  done: boolean;
  empty: boolean;
  allRejected: boolean;
  shortcuts: boolean;
  onStop?: () => void;
  onRegenerate?: () => void;
  onAcceptAll: () => void;
  onRejectAll: () => void;
}) {
  const busy = p.status === "thinking" || p.status === "streaming";
  return (
    <div className="flex items-center gap-3 pb-0.5 pe-1 ps-3 pt-1.5 @max-[440px]:flex-col @max-[440px]:items-stretch @max-[440px]:px-0">
      <p className="flex min-w-0 flex-1 items-center gap-2 text-[13px]" aria-hidden="true">
        {busy ? (
          <LoaderCircle size={15} className="flex-none animate-spin text-accent" />
        ) : p.status === "error" ? (
          <TriangleAlert size={15} className="flex-none text-danger" />
        ) : p.done || p.empty ? (
          p.allRejected ? (
            <X size={15} className="flex-none text-danger" />
          ) : (
            <Check size={15} className="flex-none text-success" />
          )
        ) : (
          <Eye size={15} className="flex-none text-accent" />
        )}
        <motion.span
          dir="auto"
          key={p.label}
          initial={{ opacity: 0, y: 2 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.16 }}
          className={`truncate ${p.status === "thinking" ? "animate-pulse text-secondary" : ""}`}
        >
          {p.label}
        </motion.span>
      </p>
      <span className="sr-only" role="status">
        {p.announce}
      </span>
      <div className="flex flex-none gap-1.5 @max-[440px]:w-full">
        {busy ? (
          p.onStop ? (
            <button type="button" onClick={p.onStop} className={GHOST}>
              {p.labels.stop}
            </button>
          ) : null
        ) : p.status === "error" || p.done || p.empty ? (
          p.onRegenerate ? (
            <button type="button" onClick={p.onRegenerate} className={GHOST}>
              <RotateCcw size={14} />
              {p.status === "error" ? p.labels.retry : p.labels.regenerate}
            </button>
          ) : null
        ) : (
          <>
            <button
              type="button"
              aria-keyshortcuts="Control+Backspace Meta+Backspace"
              onClick={p.onRejectAll}
              className={GHOST}
            >
              {p.labels.rejectAll}
            </button>
            <button
              type="button"
              aria-keyshortcuts="Control+Enter Meta+Enter"
              onClick={p.onAcceptAll}
              className={`${BTN} bg-accent text-accent-foreground hover:bg-accent-strong`}
            >
              {p.labels.acceptAll}
              {p.shortcuts ? (
                <span className="text-[11px] opacity-70">
                  {typeof navigator !== "undefined" && /Mac/.test(navigator.platform)
                    ? "⌘↵"
                    : "Ctrl↵"}
                </span>
              ) : null}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
