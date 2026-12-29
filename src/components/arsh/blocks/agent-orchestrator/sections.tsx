import { Check, Copy, RotateCcw, Square, Zap } from "lucide-react";
import { motion } from "motion/react";
import { motionTokens } from "./motion";
import {
  ModelMark,
  Pill,
  Segmented,
  formatSeconds,
  formatTokens,
  mutedText,
  successText,
} from "./parts";
import type { AgentOrchestratorLabels } from "./types";

export function OrchestratorHeader({
  goal,
  labels,
  concurrency,
  maxConcurrency,
  running,
  finished,
  onConcurrency,
  onStop,
  onRun,
}: {
  goal: string;
  labels: AgentOrchestratorLabels;
  concurrency: number;
  maxConcurrency: number;
  running: boolean;
  finished: boolean;
  onConcurrency: (value: number) => void;
  onStop: () => void;
  onRun: () => void;
}) {
  return (
<header className="border-b border-border-subtle px-5 pb-4 pt-[18px]">
  <h3 className="font-geist text-[15px] font-medium leading-[16.5px]">
    <bdi dir="auto">{goal}</bdi>
  </h3>
  <div className="mt-3.5 flex items-center justify-between gap-3">
    <div className="flex items-center gap-2.5">
      <span className="text-secondary @max-[440px]:hidden">
        {labels.concurrency ?? "Concurrency"}
      </span>
      <Segmented
        value={concurrency}
        max={maxConcurrency}
        label={labels.concurrency ?? "Concurrency"}
onChange={onConcurrency}
      />
    </div>
    {running ? (
      <button
        type="button"
        onClick={onStop}
        className="flex h-[38px] items-center gap-1.5 rounded-[13px] border border-border bg-surface px-4 text-[13px] font-medium outline-none transition-colors hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-accent/40"
      >
        <Square size={11} fill="currentColor" aria-hidden />
        {labels.stop ?? "Stop"}
      </button>
    ) : (
      <button
        type="button"
onClick={onRun}
        className="flex h-[38px] items-center gap-1.5 rounded-[13px] bg-accent px-4 text-[13px] font-medium text-white outline-none transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-accent/40 dark:bg-[oklch(from_var(--accent)_max(l,min(calc(l+0.08),0.63))_c_h)]"
      >
        {finished ? (
          <>
            <RotateCcw size={14} aria-hidden />
            {labels.runAgain ?? "Run again"}
          </>
        ) : (
          (labels.run ?? "Run")
        )}
      </button>
    )}
  </div>
</header>
  );
}

export function SummarySection({
  labels,
  leadName,
  leadMark,
  summaryMarkRef,
  phase,
  returned,
  laneCount,
  summary,
  summaryPara,
  summaryBullets,
  totalTokens,
  totalCost,
  wallMs,
  sequentialMs,
  copied,
  onCopy,
  reduced,
}: {
  labels: AgentOrchestratorLabels;
  leadName: string;
  leadMark?: React.ReactNode;
  summaryMarkRef: React.RefObject<HTMLSpanElement | null>;
  phase: string;
  returned: number;
  laneCount: number;
  summary: string;
  summaryPara: string;
  summaryBullets: string[];
  totalTokens: number;
  totalCost: number;
  wallMs: number;
  sequentialMs: number;
  copied: boolean;
  onCopy: () => void;
  reduced: boolean;
}) {
  const state = { phase, summary };
  const lanes = { length: laneCount };
  const lead = { name: leadName, mark: leadMark };
  return (
<section aria-label={labels.summary ?? "Summary"} className="relative mt-10">
  <div className="flex h-5 items-center gap-3">
    <span ref={summaryMarkRef} className="flex size-5 items-center justify-center">
      <ModelMark name={lead.name} mark={lead.mark} size={18} />
    </span>
    <span className="min-w-0 flex-1 truncate font-medium">
      {labels.summary ?? "Summary"}
    </span>
    {state.phase === "done" ? (
      <Pill tone="success">
        <Check size={13} aria-hidden />
        <bdi dir="ltr">
          {labels.merged?.(returned) ?? `Merged ${returned} results`}
        </bdi>
      </Pill>
    ) : (
      <Pill tone="neutral">
        <bdi dir="ltr">
          {labels.returned?.(returned, lanes.length) ??
            `${returned} of ${lanes.length} returned`}
        </bdi>
      </Pill>
    )}
  </div>
  {state.summary && (
    <div className="mt-2 ps-8">
      <p>
        <bdi dir="auto">{summaryPara}</bdi>
      </p>
      {summaryBullets.length > 0 && (
        <ul className="mt-2 list-disc space-y-[3px] ps-[18px] marker:text-[10px]">
          {summaryBullets.map((bullet, i) => (
            <li key={i}>
              <bdi dir="auto">{bullet}</bdi>
            </li>
          ))}
        </ul>
      )}
    </div>
  )}
  {state.phase === "done" && (
    <motion.div
      initial={reduced ? false : { opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={motionTokens.spring.gentle}
      className="ms-8 mt-3.5 border-t border-border-subtle pt-3.5"
    >
      <dl className="grid grid-cols-4 gap-4 @max-[440px]:grid-cols-2">
        {[
          [labels.tokens ?? "Tokens", formatTokens(totalTokens)],
          [labels.cost ?? "Cost", `$${totalCost.toFixed(2)}`],
          [labels.wallTime ?? "Wall time", formatSeconds(wallMs)],
          [
            labels.inSequence ?? "In sequence",
            formatSeconds(sequentialMs),
          ],
        ].map(([term, value]) => (
          <div key={term}>
            <dt className={`text-xs font-medium leading-4 ${mutedText}`}>
              {term}
            </dt>
            <dd className="mt-0.5 font-medium tabular-nums" dir="ltr">
              {value}
            </dd>
          </div>
        ))}
      </dl>
      <div className="mt-[13px] flex h-8 items-center gap-3">
        <span className={`flex items-center gap-1.5 ${successText}`}>
          <Zap size={14} aria-hidden />
          <bdi dir="ltr">
            {labels.faster?.((sequentialMs / wallMs).toFixed(1)) ??
              `${(sequentialMs / wallMs).toFixed(1)}x faster than running in sequence`}
          </bdi>
        </span>
        <button
          type="button"
          onClick={onCopy}
          className="ms-auto flex h-8 items-center gap-1.5 rounded-[13px] px-3 font-medium text-secondary outline-none transition-colors hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-accent/40"
        >
          {copied ? (
            <Check size={14} aria-hidden />
          ) : (
            <Copy size={14} aria-hidden />
          )}
          {copied
            ? (labels.copied ?? "Copied")
            : (labels.copySummary ?? "Copy summary")}
        </button>
      </div>
    </motion.div>
  )}
</section>
  );
}
