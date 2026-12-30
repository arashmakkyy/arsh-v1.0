import { motion, useReducedMotion } from "motion/react";
import { AlertCircle, Check } from "lucide-react";
import { cn } from "./cn";
import { formatTokens } from "./data";
import { KIND_LABEL, SourceMark } from "./marks";
import { motionTokens, pickTransition } from "./motion";
import type { IngestStep, KnowledgeSource } from "./types";

export const STEPS: { key: IngestStep; label: string; verb: string }[] = [
  { key: "parse", label: "Parse", verb: "Parsing" },
  { key: "chunk", label: "Chunk", verb: "Chunking" },
  { key: "embed", label: "Embed", verb: "Embedding" },
  { key: "index", label: "Index", verb: "Indexing" },
];

export function stepIndex(s: KnowledgeSource): number {
  if (s.status === "indexed") return 4;
  if (s.status === "failed") return STEPS.findIndex((x) => x.key === s.failedStep);
  if (s.status === "queued") return 0;
  return STEPS.findIndex((x) => x.key === s.status);
}

export function overallPercent(s: KnowledgeSource): number {
  if (s.status === "indexed") return 100;
  return Math.round(((stepIndex(s) + (s.progress ?? 0)) / 4) * 100);
}

export function Pipeline({ source }: { source: KnowledgeSource }) {
  const active = stepIndex(source);
  const done = source.status === "indexed";
  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={overallPercent(source)}
      aria-valuetext={
        done
          ? "Indexed"
          : source.status === "failed"
            ? `Failed at ${source.failedStep}`
            : `${STEPS[active]?.label}, step ${active + 1} of 4`
      }
      className="flex items-center gap-1 @max-[560px]:w-full"
    >
      {STEPS.map((step, i) => {
        const fill =
          done || i < active ? 1 : i === active ? (source.progress ?? 0) : 0;
        return (
          <span
            key={step.key}
            aria-hidden="true"
            className="relative h-1 w-[39px] overflow-hidden rounded-full bg-border @max-[560px]:w-auto @max-[560px]:flex-1"
          >
            <span
              className={cn(
                "absolute inset-y-0 start-0 rounded-full",
                source.status === "failed" && i === active
                  ? "bg-danger"
                  : i === active && !done
                    ? "bg-accent"
                    : done
                      ? "bg-[color-mix(in_oklab,var(--foreground)_26%,transparent)]"
                      : "bg-[color-mix(in_oklab,var(--foreground)_46%,transparent)]",
              )}
              style={{ width: `${fill * 100}%` }}
            />
          </span>
        );
      })}
    </div>
  );
}

export function Meta({ source }: { source: KnowledgeSource }) {
  if (source.status === "failed") {
    return (
      <span className="flex items-start gap-1.5 text-xs leading-[17.4px] tracking-[-0.07px] text-secondary">
        <AlertCircle size={13} className="mt-[2px] shrink-0 text-danger" aria-hidden />
        <span dir="auto">{source.error}</span>
      </span>
    );
  }
  if (source.status !== "indexed") {
    const step = STEPS[stepIndex(source)];
    const count = Math.round((source.progress ?? 0) * source.chunks);
    return (
      <span dir="ltr" className="block truncate text-xs leading-[17.4px] tracking-[-0.07px] text-muted">
        {source.status === "queued" ? (
          "Queued"
        ) : (
          <>
            {step?.verb}
            <span aria-hidden="true" className="mx-[7px] inline-block size-[3px] rounded-full bg-muted align-middle opacity-45" />
            <span className="tabular-nums">
              {count} of {source.chunks} chunks
            </span>
          </>
        )}
      </span>
    );
  }
  return (
    <span dir="ltr" className="flex items-center gap-[7px] truncate text-xs leading-[17.4px] tracking-[-0.07px] text-muted">
      <span className="truncate">
        {source.pages} pages
        <span aria-hidden="true" className="mx-[7px] inline-block size-[3px] rounded-full bg-muted align-middle opacity-45" />
        {source.chunks} chunks
        <span aria-hidden="true" className="mx-[7px] inline-block size-[3px] rounded-full bg-muted align-middle opacity-45" />
        {formatTokens(source.tokens)} tokens
        {source.note && (
          <span className="@max-[560px]:hidden">
            <span aria-hidden="true" className="mx-[7px] inline-block size-[3px] rounded-full bg-muted align-middle opacity-45" />
            {source.note}
          </span>
        )}
      </span>
    </span>
  );
}

export function SourceRow({
  source,
  onRetry,
  onRemove,
}: {
  source: KnowledgeSource;
  onRetry: (id: string) => void;
  onRemove: (id: string) => void;
}) {
  const reduced = useReducedMotion();
  const working = source.status !== "indexed" && source.status !== "failed";
  return (
    <motion.li
      layout={!reduced}
      initial={reduced ? false : { opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: "auto" }}
      exit={reduced ? { opacity: 0 } : { opacity: 0, height: 0 }}
      transition={pickTransition(reduced, motionTokens.spring.smooth)}
      className="overflow-hidden border-b border-border-subtle last:border-b-0"
    >
      <div className="flex items-center px-5 py-[11px] @max-[560px]:flex-wrap @max-[560px]:gap-y-[9px] @max-[560px]:px-4 @max-[560px]:pt-[13px] @max-[560px]:pb-[9px]">
        <div className="me-3 flex min-w-0 flex-1 items-start gap-3 @max-[560px]:me-0 @max-[560px]:basis-full">
          <span className="mt-px">
            <SourceMark kind={source.kind} size={18} />
          </span>
          <div className="min-w-0 flex-1">
            <p
              title={source.name}
              dir="auto"
              className="truncate text-[13px] leading-[18.85px] font-medium tracking-[-0.07px] text-foreground"
            >
              {source.name}
              <span className="sr-only">, {KIND_LABEL[source.kind]}</span>
            </p>
            <Meta source={source} />
          </div>
          <span className="ms-auto shrink-0 @min-[561px]:hidden">
            {source.status === "indexed" && <Check size={16} className="mt-[11px] block text-success" aria-label="Indexed" />}
            {source.status === "failed" &&
              (source.retryable === false ? (
                <button type="button" onClick={() => onRemove(source.id)} aria-label={`Remove ${source.name}`} className="h-8 rounded-[13px] border border-border-subtle bg-surface px-3 text-[13px] font-medium text-foreground outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-outline)]">
                  Remove
                </button>
              ) : (
                <button type="button" onClick={() => onRetry(source.id)} aria-label={`Retry ${source.name}`} className="h-8 rounded-[13px] border border-border-subtle bg-surface px-3 text-[13px] font-medium text-foreground outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-outline)]">
                  Retry
                </button>
              ))}
            {working && (
              <span dir="ltr" className="text-xs text-secondary tabular-nums">{overallPercent(source)}%</span>
            )}
          </span>
        </div>
        <div className="@max-[560px]:w-full @max-[560px]:ps-[30px]">
          <Pipeline source={source} />
        </div>
        <div className="flex w-[92px] shrink-0 items-center justify-end @max-[560px]:hidden">
          {source.status === "indexed" && <Check size={16} className="text-success" aria-label="Indexed" />}
          {source.status === "failed" &&
            (source.retryable === false ? (
              <button type="button" onClick={() => onRemove(source.id)} aria-label={`Remove ${source.name}`} className="h-8 rounded-[13px] border border-border-subtle bg-surface px-3 text-[13px] font-medium tracking-normal text-foreground outline-none transition-colors hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-[var(--focus-outline)]">
                Remove
              </button>
            ) : (
              <button type="button" onClick={() => onRetry(source.id)} aria-label={`Retry ${source.name}`} className="h-8 rounded-[13px] border border-border-subtle bg-surface px-3 text-[13px] font-medium tracking-normal text-foreground outline-none transition-colors hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-[var(--focus-outline)]">
                Retry
              </button>
            ))}
          {working && (
            <span dir="ltr" className="text-xs leading-[17.4px] tracking-[-0.07px] text-secondary tabular-nums">
              {overallPercent(source)}%
            </span>
          )}
        </div>
      </div>
    </motion.li>
  );
}

