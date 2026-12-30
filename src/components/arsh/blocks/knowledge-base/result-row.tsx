import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check, Copy } from "lucide-react";
import { cn } from "./cn";
import { SourceMark } from "./marks";
import { motionTokens, pickTransition } from "./motion";
import { Dot, Highlight } from "./parts";
import type { KnowledgeSource, RetrievedChunk } from "./types";

export interface RankedChunk extends RetrievedChunk {
  rank: number;
  previousRank?: number;
}

export function ResultRow({
  result,
  source,
  query,
  rerank,
  overlap,
  expanded,
  onToggle,
}: {
  result: RankedChunk;
  source?: KnowledgeSource;
  query: string;
  rerank: boolean;
  overlap: number;
  expanded: boolean;
  onToggle: () => void;
}) {
  const reduced = useReducedMotion();
  const [copied, setCopied] = useState(false);
  const score = rerank ? (result.relevance ?? result.similarity) : result.similarity;
  const delta =
    result.previousRank != null ? result.previousRank - result.rank : 0;
  return (
    <motion.li
      layout={!reduced}
      transition={pickTransition(reduced, motionTokens.spring.smooth)}
      className={cn(
        "border-b border-border-subtle transition-colors last:border-b-0",
        expanded
          ? "bg-[color-mix(in_oklab,var(--accent)_6%,var(--surface))]"
          : "hover:bg-[color-mix(in_oklab,var(--foreground)_2.5%,var(--surface))]",
      )}
    >
      <div className={cn("px-5 py-3 @max-[560px]:px-4 @max-[560px]:pt-[13px] @max-[560px]:pb-[13px]", expanded && "pb-6 @max-[560px]:pb-[13px]")}>
        <button
          type="button"
          aria-expanded={expanded}
          aria-label={`Result ${result.rank}, ${source?.name ?? "Source"}${result.location ? `, ${result.location}` : ""}, ${rerank ? "reranker score" : "similarity"} ${score.toFixed(2)}${delta ? `, ${delta > 0 ? `up ${delta}` : `down ${-delta}`} after reranking, was ${result.previousRank}` : ""}`}
          onClick={onToggle}
          className="flex w-full items-center gap-2 text-start outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-outline)] rounded-md @max-[560px]:items-start"
        >
          <span className="sr-only">Result {result.rank}</span>
          {source && <SourceMark kind={source.kind} size={15} />}
          <span className="flex min-w-0 flex-1 items-baseline gap-2 @max-[560px]:flex-col @max-[560px]:gap-0">
            <span dir="auto" className="truncate text-[13px] leading-[18.85px] font-medium tracking-[-0.07px] text-foreground @max-[560px]:max-w-[186px] @max-[560px]:overflow-visible @max-[560px]:whitespace-normal">
              {source?.name}
            </span>
            {result.location && (
              <span dir="ltr" className="shrink-0 truncate text-xs leading-[17.4px] tracking-[-0.07px] text-muted @max-[560px]:max-w-full">
                {result.location}
              </span>
            )}
          </span>
          {delta !== 0 && (
            <span
              dir="ltr"
              aria-hidden="true"
              className={cn(
                "shrink-0 text-xs leading-[17.4px] tracking-[-0.07px] tabular-nums",
                delta > 0 ? "text-success" : "text-muted",
              )}
            >
              {delta > 0 ? "↑" : "↓"} {Math.abs(delta)}
            </span>
          )}
          <span aria-hidden="true" className="relative h-1 w-[52px] shrink-0 overflow-hidden rounded-full bg-border @max-[560px]:hidden">
            <motion.span
              animate={{ width: `${score * 100}%` }}
              transition={pickTransition(reduced, motionTokens.spring.smooth)}
              className="absolute inset-y-0 start-0 rounded-full bg-accent"
            />
          </span>
          <span dir="ltr" className="w-[27px] shrink-0 text-end text-xs leading-[17.4px] tracking-[-0.07px] text-foreground tabular-nums @max-[560px]:mt-[1px]">
            {score.toFixed(2)}
          </span>
          <span className="sr-only">
            {rerank ? "Reranker score" : "Similarity"} {score.toFixed(2)}
          </span>
        </button>
        <div className="relative mt-1.5 ps-[26px] @max-[560px]:ps-0">
          <AnimatePresence initial={false}>
            {expanded && result.before && (
              <motion.p
                key="before"
                initial={reduced ? false : { opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={reduced ? { opacity: 0 } : { opacity: 0, height: 0 }}
                transition={pickTransition(reduced, motionTokens.spring.smooth)}
                dir="auto"
                className="overflow-hidden text-[13px] leading-[20.15px] tracking-[-0.07px] text-muted"
              >
                {result.before}
              </motion.p>
            )}
          </AnimatePresence>
          <p
            dir="auto"
            className={cn(
              "text-[13px] leading-[20.15px] tracking-[-0.07px] text-secondary",
              !expanded && "max-h-[40.3px] overflow-hidden",
            )}
          >
            <Highlight text={result.text} query={query} />
          </p>
          {!expanded && (
            <span
              aria-hidden="true"
              className={cn(
                "pointer-events-none absolute end-0 bottom-0 h-[20px] w-24 bg-gradient-to-r from-transparent to-surface rtl:bg-gradient-to-l @max-[560px]:hidden",
              )}
            />
          )}
          <AnimatePresence initial={false}>
            {expanded && result.after && (
              <motion.p
                key="after"
                initial={reduced ? false : { opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={reduced ? { opacity: 0 } : { opacity: 0, height: 0 }}
                transition={pickTransition(reduced, motionTokens.spring.smooth)}
                dir="auto"
                className="overflow-hidden text-[13px] leading-[20.15px] tracking-[-0.07px] text-muted"
              >
                {result.after}
              </motion.p>
            )}
          </AnimatePresence>
          {expanded && (
            <div className="mt-2.5 flex items-center gap-2 text-xs leading-[17.4px] tracking-[-0.07px] text-muted">
              <span dir="ltr" className="tabular-nums">
                Similarity {result.similarity.toFixed(2)}
                <Dot />
                Reranker {(result.relevance ?? 0).toFixed(2)}
                <Dot />
                {overlap} token overlap
              </span>
              <button
                type="button"
                onClick={() => {
                  void navigator.clipboard?.writeText(result.text).catch(() => {});
                  setCopied(true);
                  setTimeout(() => setCopied(false), 1600);
                }}
                className="ms-auto flex items-center gap-1.5 rounded-md px-1 py-0.5 text-xs font-medium text-secondary outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-[var(--focus-outline)]"
              >
                {copied ? <Check size={14} aria-hidden /> : <Copy size={14} aria-hidden />}
                {copied ? "Copied" : "Copy chunk"}
              </button>
            </div>
          )}
        </div>
      </div>
    </motion.li>
  );
}

