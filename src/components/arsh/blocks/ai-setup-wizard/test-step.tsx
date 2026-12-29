import { ArrowUp, CornerDownRight, Square } from "lucide-react";
import { motion } from "motion/react";
import type { FormEvent } from "react";
import { cn } from "./cn";
import { ACCENT_BG, SECTION_LABEL } from "./parts";
import { fill, type AiSetupWizardLabels, type WizardModel, type WizardSource } from "./types";
import type { AnswerState } from "./use-wizard";

function AnswerText({ text, citationsReady }: { text: string; citationsReady: boolean }) {
  const parts = text.split(/(\[\d+\])/g);
  return (
    <p className="mt-1.5 text-[13px] leading-5 text-secondary">
      <bdi dir="ltr">
        {parts.map((part, i) => {
          const match = /^\[(\d+)\]$/.exec(part);
          if (!match) return <span key={i}>{part}</span>;
          return (
            <motion.span
              key={i}
              initial={{ opacity: 0 }}
              animate={{ opacity: citationsReady ? 1 : 0 }}
              transition={{ duration: 0.16, delay: citationsReady ? Number(match[1]) * 0.04 : 0 }}
              className="mx-0.5 inline-flex h-[18px] min-w-[18px] items-center justify-center rounded bg-surface-muted px-1 align-middle text-[11px] leading-none text-secondary tabular-nums"
            >
              {match[1]}
            </motion.span>
          );
        })}
      </bdi>
    </p>
  );
}

export function TestStep({
  model,
  connectedCount,
  suggestions,
  question,
  answer,
  asking,
  sources,
  labels,
  onQuestion,
  onAsk,
  onStop,
}: {
  model?: WizardModel;
  connectedCount: number;
  suggestions: string[];
  question: string;
  answer: AnswerState | null;
  asking: boolean;
  sources: WizardSource[];
  labels: AiSetupWizardLabels;
  onQuestion: (value: string) => void;
  onAsk: (question: string) => void;
  onStop: () => void;
}) {
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (asking) onStop();
    else onAsk(question);
  };
  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <label htmlFor="ai-setup-wizard-question" className={SECTION_LABEL}>
          {labels.testQuestion}
        </label>
        {model ? (
          <span className="flex items-center gap-1.5 text-xs leading-4 text-muted">
            <span className="flex size-3.5 items-center justify-center">{model.mark}</span>
            <bdi dir="ltr">{model.name}</bdi>
          </span>
        ) : null}
      </div>
      <form
        onSubmit={submit}
        className="mt-2 flex h-10 items-center gap-2 rounded-lg border border-border bg-surface ps-4 pe-1"
      >
        <input
          id="ai-setup-wizard-question"
          value={question}
          onChange={(e) => onQuestion(e.target.value)}
          placeholder={labels.askPlaceholder}
          dir="auto"
          className="min-w-0 flex-1 bg-transparent text-[13px] leading-5 outline-none placeholder:text-muted"
        />
        <button
          type="submit"
          aria-label={asking ? labels.stop : labels.ask}
          disabled={!asking && !question.trim()}
          className={cn(
            "flex h-8 w-[42px] shrink-0 cursor-pointer items-center justify-center rounded-[13px] text-white transition-opacity outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-default disabled:opacity-50",
            ACCENT_BG,
          )}
        >
          {asking ? (
            <Square className="size-3.5 fill-current" aria-hidden />
          ) : (
            <ArrowUp className="size-4" aria-hidden />
          )}
        </button>
      </form>
      <div className="mt-3 flex h-[236px] flex-col overflow-hidden rounded-lg border border-border px-4 py-3.5">
        {answer ? (
          <>
            <p className="truncate text-[13px] leading-5 font-medium">
              <bdi dir="ltr">{answer.question}</bdi>
            </p>
            <AnswerText text={answer.shown} citationsReady={!answer.streaming} />
            {answer.citations.length > 0 ? (
              <ul className="mt-auto border-t border-border-subtle pt-2">
                {answer.citations.map((citation, i) => {
                  const source = sources.find((s) => s.id === citation.sourceId);
                  return (
                    <motion.li
                      key={`${citation.sourceId}-${citation.title}`}
                      initial={{ opacity: 0, y: 2 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.16, delay: i * 0.04 }}
                      className="flex h-6 items-center gap-2 text-[13px] leading-5"
                    >
                      <span className="w-3 shrink-0 text-xs text-muted tabular-nums">{i + 1}</span>
                      <span className="flex size-3.5 shrink-0 items-center justify-center">
                        {source?.mark}
                      </span>
                      <span className="min-w-0 flex-1 truncate">
                        <bdi dir="ltr">{citation.title}</bdi>
                      </span>
                      <span className="shrink-0 text-xs leading-4 text-muted @max-[400px]:hidden">
                        <bdi dir="ltr">{source?.name}</bdi>
                      </span>
                    </motion.li>
                  );
                })}
              </ul>
            ) : null}
          </>
        ) : (
          <>
            <p className="text-[13px] leading-5 text-muted">
              <bdi dir="ltr">
                {connectedCount === 1
                  ? labels.answersOnlyUseOne
                  : fill(labels.answersOnlyUseMany, { count: connectedCount })}
              </bdi>
            </p>
            <ul className="mt-2">
              {suggestions.slice(0, 3).map((suggestion) => (
                <li key={suggestion}>
                  <button
                    type="button"
                    onClick={() => onAsk(suggestion)}
                    className="flex h-8 w-full cursor-pointer items-center gap-2 rounded-md px-2 text-start text-[13px] leading-5 outline-none transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-accent"
                  >
                    <CornerDownRight className="size-3.5 shrink-0 text-muted rtl:-scale-x-100" aria-hidden />
                    <span className="truncate">
                      <bdi dir="ltr">{suggestion}</bdi>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </div>
  );
}

