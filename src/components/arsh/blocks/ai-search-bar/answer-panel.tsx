import { Fragment, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Check, Copy, TriangleAlert, X } from "lucide-react";
import { ACCENT_INK, cn } from "./cn";
import { pickTransition } from "./motion";
import type { AiSearchLabels, AiSearchResult } from "./types";

export type AnswerPhase = "idle" | "thinking" | "writing" | "done" | "error";

export interface AnswerState {
  phase: AnswerPhase;
  text: string;
  sourceIds: string[];
  error?: string;
}

interface PanelProps {
  answer: AnswerState;
  labels: AiSearchLabels;
  model: { name: string; mark?: ReactNode };
  results: AiSearchResult[];
  copied: boolean;
  onCopy: () => void;
  onClose: () => void;
  onRetry: () => void;
  onCite: (resultId: string, hover: boolean) => void;
  onCitePick: (resultId: string) => void;
}

function renderText(
  text: string,
  sourceIds: string[],
  results: AiSearchResult[],
  onCite: PanelProps["onCite"],
  onCitePick: PanelProps["onCitePick"],
): ReactNode[] {
  const nodes: ReactNode[] = [];
  const pattern = /(\[\d+\]|`[^`]+`)/g;
  let last = 0;
  let key = 0;
  for (const match of text.matchAll(pattern)) {
    const index = match.index ?? 0;
    if (index > last) nodes.push(<Fragment key={key++}>{text.slice(last, index)}</Fragment>);
    const token = match[0];
    if (token.startsWith("`")) {
      nodes.push(
        <code
          key={key++}
          className="rounded-md border border-border bg-surface shadow-[var(--shadow-resting)] px-1 py-px font-mono text-[12px] leading-[22px] whitespace-nowrap"
        >
          {token.slice(1, -1)}
        </code>,
      );
    } else {
      const number = Number(token.slice(1, -1));
      const resultId = sourceIds[number - 1];
      const result = results.find((r) => r.id === resultId);
      nodes.push(
        <button
          key={key++}
          type="button"
          aria-label={`Source ${number}${result ? `: ${result.title}` : ""}`}
          onMouseEnter={() => resultId && onCite(resultId, true)}
          onMouseLeave={() => resultId && onCite(resultId, false)}
          onFocus={() => resultId && onCite(resultId, true)}
          onBlur={() => resultId && onCite(resultId, false)}
          onClick={() => resultId && onCitePick(resultId)}
          className={cn(
            "mx-px inline-flex h-[18px] w-5 translate-y-[3px] items-center justify-center rounded-full bg-accent/[0.07] px-[5px] text-[12px] leading-[18px] font-medium transition-colors outline-none hover:bg-accent/[0.13] focus-visible:ring-2 focus-visible:ring-accent/50 dark:bg-accent/[0.16] dark:hover:bg-accent/25",
            ACCENT_INK,
          )}
        >
          {number}
        </button>,
      );
    }
    last = index + token.length;
  }
  if (last < text.length) nodes.push(<Fragment key={key++}>{text.slice(last)}</Fragment>);
  return nodes;
}

export function AnswerPanel(props: PanelProps) {
  const { answer, labels, model, results, copied } = props;
  const reduced = useReducedMotion();
  const busy = answer.phase === "thinking" || answer.phase === "writing";
  const status =
    answer.phase === "thinking"
      ? labels.thinking
      : answer.phase === "writing"
        ? labels.writing
        : answer.sourceIds.length === 0
          ? labels.noSources
          : answer.sourceIds.length === 1
            ? labels.source.replace("{count}", "1")
            : labels.sources.replace("{count}", String(answer.sourceIds.length));

  return (
    <motion.div
      role="region"
      aria-label={labels.answerTitle}
      aria-busy={busy}
      initial={reduced ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={pickTransition(reduced, { duration: 0.16, ease: [0.22, 1, 0.36, 1] })}
      className="rounded-2xl bg-surface-muted px-3 pt-2 pb-3.5 dark:bg-surface-raised @max-[520px]:pb-[15px]"
    >
      <div className="flex h-8 items-center gap-2">
        <span className="grid size-4 shrink-0 place-items-center [&>svg]:size-4">{model.mark}</span>
        <span className="text-[13px] leading-5 font-medium">{labels.answerTitle}</span>
        <span className="text-[12px] leading-5 text-secondary" aria-hidden="true">
          {busy && !reduced ? (
            <motion.span
              animate={{ opacity: [0.45, 1, 0.45] }}
              transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
              className="inline-block"
            >
              {status}
            </motion.span>
          ) : (
            status
          )}
        </span>
        <span className="ms-auto flex items-center gap-0.5">
          <button
            type="button"
            aria-label={labels.copyAnswer}
            onClick={props.onCopy}
            className="grid size-7 cursor-pointer place-items-center rounded-lg text-secondary transition-colors outline-none hover:bg-surface hover:text-foreground focus-visible:ring-2 focus-visible:ring-accent/50"
          >
            {copied ? <Check size={14} className="text-success" /> : <Copy size={14} />}
          </button>
          <button
            type="button"
            aria-label={labels.closeAnswer}
            onClick={props.onClose}
            className="grid size-7 cursor-pointer place-items-center rounded-lg text-secondary transition-colors outline-none hover:bg-surface hover:text-foreground focus-visible:ring-2 focus-visible:ring-accent/50"
          >
            <X size={14} />
          </button>
        </span>
      </div>
      {answer.phase === "error" ? (
        <div className="flex min-h-[44px] items-center gap-3 pt-1">
          <TriangleAlert size={16} className="shrink-0 text-danger" />
          <p className="min-w-0 flex-1 text-[13px] leading-[22px]">{answer.error ?? labels.errorFallback}</p>
          <button
            type="button"
            onClick={props.onRetry}
            className="shrink-0 cursor-pointer rounded-full bg-surface px-3 py-1 text-[12px] font-medium shadow-[var(--shadow-resting)] transition-colors outline-none hover:bg-background focus-visible:ring-2 focus-visible:ring-accent/50"
          >
            {labels.tryAgain}
          </button>
        </div>
      ) : (
        <p className="min-h-[44px] pt-1 text-[13px] leading-[22px] @max-[520px]:tracking-[-0.07px]">
          {answer.text ? (
            renderText(answer.text, answer.sourceIds, results, props.onCite, props.onCitePick)
          ) : (
            <span className="flex h-8 items-center gap-1.5" aria-hidden="true">
              {[0, 1, 2].map((dot) => (
                <motion.span
                  key={dot}
                  animate={reduced ? undefined : { opacity: [0.25, 0.9, 0.25] }}
                  transition={{ duration: 1.1, repeat: Infinity, delay: dot * 0.16, ease: "easeInOut" }}
                  className="size-1.5 rounded-full bg-muted"
                />
              ))}
            </span>
          )}
        </p>
      )}
    </motion.div>
  );
}
