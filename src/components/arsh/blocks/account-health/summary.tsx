import { Check, Loader2, RefreshCw } from "lucide-react";
import { ClaudeLogo } from "./brand-icons";
import type { AccountHealthPeriod } from "./types";

export type SummaryState =
  | { phase: "thinking" }
  | { phase: "streaming" | "done"; text: string; shown: number }
  | { phase: "error" };
export type ActionState = "idle" | "pending" | "done" | "error";

export function SummarySection({
  period,
  summary,
  actionState,
  announcement,
  model,
  reduced,
  onRegenerate,
  onAction,
}: {
  period: AccountHealthPeriod;
  summary: SummaryState;
  actionState: ActionState;
  announcement: string;
  model: { name: string; mark?: React.ReactNode };
  reduced: boolean;
  onRegenerate: () => void;
  onAction: () => void;
}) {
  const summaryWords =
    summary.phase === "streaming" || summary.phase === "done"
      ? summary.text.split(/\s+/).filter(Boolean).slice(0, summary.shown)
      : [];
  const summaryReady = summary.phase === "done";
  const runSummary = onRegenerate;
  const runAction = onAction;
  return (
      <div className="border-t border-border-subtle px-6 pt-4 pb-6 @max-[520px]:px-4 @max-[520px]:pb-4">
        <div className="flex h-7 items-center gap-2">
          {model.mark ?? <ClaudeLogo size={14} />}
          <span
            className={`text-xs leading-[18px] font-medium ${
              summary.phase === "thinking" && !reduced ? "animate-pulse text-muted" : ""
            }`}
          >
            Risk summary
          </span>
          <span className="ms-auto text-xs leading-[18px] text-muted @max-[520px]:hidden">
            <bdi dir="ltr">{model.name}</bdi>
          </span>
          <button
            type="button"
            aria-label="Regenerate summary"
            onClick={runSummary}
            className="ms-auto flex h-8 w-8 cursor-pointer items-center justify-center rounded-[13px] text-secondary transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent @min-[521px]:ms-0"
          >
            <RefreshCw size={14} strokeWidth={1.5} aria-hidden="true" className={summary.phase === "thinking" && !reduced ? "animate-spin" : ""} />
          </button>
        </div>

        <div aria-busy={summary.phase === "thinking" || summary.phase === "streaming"} className="mt-2 min-h-5">
          {summary.phase === "error" ? (
            <p className="text-secondary">
              Couldn&apos;t write the summary.{" "}
              <button type="button" onClick={runSummary} className="cursor-pointer font-medium text-accent underline underline-offset-2">
                Try again
              </button>
            </p>
          ) : (
            <p className="text-secondary">
              <bdi dir="ltr">
                {summaryWords.map((word, i) => (
                  <span key={i} className={reduced ? undefined : "animate-[ah-word_140ms_ease-out]"}>
                    {word}
                    {i < summaryWords.length - 1 ? " " : ""}
                  </span>
                ))}
              </bdi>
            </p>
          )}
        </div>

        <div
          inert={!summaryReady || undefined}
          className={`mt-4 flex items-center gap-4 border-t border-border-subtle pt-4 transition-opacity duration-200 @max-[440px]:flex-col @max-[440px]:items-stretch ${
            summaryReady ? "opacity-100" : "opacity-0"
          }`}
        >
          <div className="min-w-0 flex-1">
            <p className="truncate font-medium">
              <bdi dir="ltr">{period.action.title}</bdi>
            </p>
            {actionState === "done" && period.action.doneLabel ? (
              <p className="flex items-center gap-1 truncate text-xs leading-[18px] text-[oklch(from_var(--tone-green)_calc(l*0.92)_calc(c*1.25)_h)]">
                <Check size={12} strokeWidth={1.5} aria-hidden="true" className="shrink-0" />
                <bdi dir="ltr">{period.action.doneLabel}</bdi>
              </p>
            ) : actionState === "error" ? (
              <p className="truncate text-xs leading-[18px] text-[oklch(from_var(--tone-rose)_calc(l*0.92)_calc(c*1.25)_h)]">
                Something went wrong. Try again.
              </p>
            ) : (
              <p className="truncate text-xs leading-[18px] text-muted">
                <bdi dir="ltr">{period.action.reason}</bdi>
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={runAction}
            disabled={actionState === "pending" || actionState === "done"}
            className="flex h-8 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-[13px] bg-accent px-3 text-[13px] leading-[18.85px] font-medium whitespace-nowrap text-control-thumb transition-colors hover:bg-accent-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-default dark:bg-[oklch(from_var(--accent)_calc(max(l,min(l+0.08,0.63)))_c_h)] dark:hover:bg-[oklch(from_var(--accent-strong)_calc(max(l,min(l+0.08,0.55)))_c_h)] @max-[440px]:w-full"
          >
            {actionState === "pending" ? (
              <Loader2 size={14} strokeWidth={1.5} aria-hidden="true" className="animate-spin" />
            ) : actionState === "done" ? (
              <Check size={14} strokeWidth={1.5} aria-hidden="true" />
            ) : null}
            <bdi dir="ltr">
              {actionState === "done" ? "Scheduled" : actionState === "error" ? "Retry" : period.action.label}
            </bdi>
          </button>
        </div>
        <span aria-live="polite" className="sr-only">
          {announcement}
        </span>
      </div>
  );
}
