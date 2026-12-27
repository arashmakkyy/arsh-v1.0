import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { CircleAlert, CornerDownRight, LoaderCircle, Sparkles } from "lucide-react";
import { motionTokens } from "../../lib/motion-tokens";
import { ChartView, Legend } from "./chart";
import type { AskYourDataChart, AskYourDataLabels, AskYourDataResult } from "./types";

export type Phase = "idle" | "writing" | "running" | "done" | "error";
const CHARTS: AskYourDataChart[] = ["bar", "line", "table"];
const fill = (s: string, source: string) => s.replace("{source}", source);

export interface StageProps {
  phase: Phase;
  result: AskYourDataResult | null;
  error: { message: string; stage: "sql" | "query"; noMatch?: boolean } | null;
  chart: AskYourDataChart;
  setChart: (c: AskYourDataChart) => void;
  labels: AskYourDataLabels;
  sourceName: string;
  suggestions: string[];
  scanned: { n: number; total?: number };
  insightWords: number;
  onSuggestion: (s: string) => void;
  onRetry: () => void;
}

function ChartSwitch({ chart, setChart, labels, wide }: Pick<StageProps, "chart" | "setChart" | "labels"> & { wide?: boolean }) {
  return (
    <div role="group" aria-label={labels.table}
      className={`gap-0.5 rounded-[14px] border border-border bg-surface-muted p-[3px] ${wide
        ? "mt-3 hidden [@container(max-width:519px)]:flex"
        : "flex flex-none [@container(max-width:519px)]:hidden"}`}>
      {CHARTS.map((c) => (
        <button key={c} type="button" aria-pressed={chart === c} onClick={() => setChart(c)}
          onKeyDown={(e) => {
            if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
            e.preventDefault();
            const d = (e.key === "ArrowRight" ? 1 : -1) * (getComputedStyle(e.currentTarget).direction === "rtl" ? -1 : 1);
            setChart(CHARTS[(CHARTS.indexOf(c) + d + CHARTS.length) % CHARTS.length]!);
          }}
          className={`h-[30px] rounded-[10px] px-3 font-medium transition-colors focus-visible:outline-2 focus-visible:outline-accent ${chart === c
            ? "border border-border bg-surface text-accent"
            : "border border-transparent text-muted hover:text-foreground"}`}>
          {labels[c]}
        </button>
      ))}
    </div>
  );
}

function Suggestions({ suggestions, onSuggestion }: Pick<StageProps, "suggestions" | "onSuggestion">) {
  if (!suggestions.length) return null;
  return (
    <div className="mt-4 space-y-1">
      {suggestions.map((s) => (
        <button key={s} type="button" onClick={() => onSuggestion(s)}
          className="flex w-full items-center gap-2.5 rounded-[10px] px-1 py-[9px] text-start text-[13px] leading-5 text-foreground transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-accent">
          <CornerDownRight className="size-3.5 flex-none text-muted" strokeWidth={1.5} aria-hidden="true" />
          <span className="min-w-0">{s}</span>
        </button>
      ))}
    </div>
  );
}

export function Stage(p: StageProps) {
  const reduced = useReducedMotion();
  const fade = reduced ? motionTokens.reduced.fade : { duration: 0.16, ease: motionTokens.ease.enter };
  const { labels, result, error, phase } = p;
  return (
    <AnimatePresence mode="wait" initial={false}>
      {phase === "done" && result ? (
        <motion.div key="result" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={fade}>
          <div className="flex items-start gap-3">
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium">{result.title}</p>
              {result.subtitle && <p className="truncate text-xs leading-5 text-muted">{result.subtitle}</p>}
            </div>
            <ChartSwitch chart={p.chart} setChart={p.setChart} labels={labels} />
          </div>
          <ChartSwitch chart={p.chart} setChart={p.setChart} labels={labels} wide />
          <div className="mt-3"><Legend result={result} /></div>
          <div className="mt-3">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={p.chart} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={fade}>
                <ChartView result={result} chart={p.chart} labels={labels} />
              </motion.div>
            </AnimatePresence>
          </div>
          {result.insight && (
            <p className="mt-3 flex min-h-10 items-start gap-2 text-xs leading-5 text-secondary">
              <Sparkles className="mt-[3px] size-3.5 flex-none text-accent" strokeWidth={1.5} aria-hidden="true" />
              <span aria-hidden="true" dir="auto" className="[unicode-bidi:isolate]">
                {result.insight.split(/\s+/).map((w, i, arr) => (
                  <span key={i} className={i < p.insightWords ? "" : "invisible"}>{w}{i < arr.length - 1 ? " " : ""}</span>
                ))}
              </span>
              <span className="sr-only">{result.insight}</span>
            </p>
          )}
        </motion.div>
      ) : phase === "error" && error ? (
        <motion.div key="error" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={fade}>
          <div className="flex items-start gap-2.5">
            <CircleAlert className="mt-0.5 size-4 flex-none text-danger" strokeWidth={1.5} aria-hidden="true" />
            <div>
              <p className="font-medium">{error.noMatch ? labels.noMatchingData : error.stage === "sql" ? labels.couldNotWrite : labels.queryFailed}</p>
              <p className="text-xs leading-5 text-muted">{error.noMatch ? labels.tryDifferent : labels.tryAgain}</p>
            </div>
          </div>
          <p className="mt-4 text-secondary">{error.message}</p>
          {!error.noMatch && (
            <button type="button" onClick={p.onRetry}
              className="mt-4 h-8 rounded-[10px] border border-border px-3 font-medium hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-accent">
              {labels.tryAgain}
            </button>
          )}
          <Suggestions suggestions={p.suggestions} onSuggestion={p.onSuggestion} />
        </motion.div>
      ) : phase === "writing" || phase === "running" ? (
        <motion.div key="busy" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={fade}>
          <div className="flex items-start gap-2.5">
            <LoaderCircle className={`mt-0.5 size-4 flex-none text-muted ${reduced ? "" : "animate-spin"}`} strokeWidth={1.5} aria-hidden="true" />
            <div>
              <p className="font-medium">
                {phase === "writing" ? labels.writingSql : (
                  <>{labels.runningQuery} <span className="font-normal text-muted">·</span>{" "}
                    <span className="inline-block text-end font-normal tabular-nums text-secondary"
                      style={p.scanned.total ? { minWidth: `${p.scanned.total.toLocaleString("en-US").length}ch` } : undefined}>
                      {p.scanned.n.toLocaleString("en-US")}
                    </span>{" "}
                    <span className="font-normal text-muted">{labels.rows}</span></>
                )}
              </p>
              <p className="text-xs leading-5 text-muted">
                {phase === "writing" ? fill(labels.readingSchema, p.sourceName) : fill(labels.readOnlyOn, p.sourceName)}
              </p>
            </div>
          </div>
          <div aria-hidden="true" className={`mt-5 ${reduced ? "" : "animate-pulse"}`}>
            <div className="flex gap-4">
              {[72, 72, 72].map((w, i) => <span key={i} className="h-2 rounded-full bg-surface-muted" style={{ width: w }} />)}
            </div>
            <div className="mt-8 flex h-[150px] items-end gap-[3.5%] px-[6%]">
              {[52, 68, 60, 76, 56, 82, 90, 78, 96, 86, 104, 98].map((h, i) => (
                <span key={i} className="flex-1 rounded-t-[4px] bg-surface-muted" style={{ height: h }} />
              ))}
            </div>
            <div className="border-t border-border-subtle" />
            <div className="mt-6 h-2 w-[62%] rounded-full bg-surface-muted" />
          </div>
        </motion.div>
      ) : (
        <motion.div key="idle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={fade}>
          <p className="font-medium">{labels.emptyTitle}</p>
          <p className="text-xs leading-5 text-muted">{fill(labels.emptyBody, p.sourceName)}</p>
          <Suggestions suggestions={p.suggestions} onSuggestion={p.onSuggestion} />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
