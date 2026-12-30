import { useCallback, useEffect, useRef, useState } from "react";
import { Cases } from "./cases";
import { cn } from "./cn";
import { sampleResults, sampleRuns, sampleSuite } from "./data";
import { Grid } from "./grid";
import { computeStats } from "./stats";
import { Header } from "./header";
import { Summary } from "./summary";
import {
  DEFAULT_LABELS,
  fmtDuration,
  isImproved,
  isRegression,
  type EvalCaseResult,
  type EvalFilter,
  type EvalSuiteProps,
} from "./types";

type Phase = "idle" | "running" | "done" | "failed";

export function EvalSuite(props: EvalSuiteProps) {
  const suite = props.suite ?? sampleSuite;
  const runs = props.runs ?? sampleRuns;
  const labels = { ...DEFAULT_LABELS, ...props.labels };
  const [phase, setPhase] = useState<Phase>("idle");
  const [results, setResults] = useState<Record<string, EvalCaseResult>>({});
  const [running, setRunning] = useState<Set<string>>(new Set());
  const [filter, setFilter] = useState<EvalFilter>(props.defaultFilter ?? "regressions");
  const [openId, setOpenId] = useState<string | null>(null);
  const [visible, setVisible] = useState(5);
  const [selectedRun, setSelectedRun] = useState(Math.min(6, runs.length - 1));
  const [triaged, setTriaged] = useState<Record<string, { action: "expected" | "issue"; key?: string }>>({});
  const [announce, setAnnounce] = useState("");
  const abortRef = useRef<AbortController | null>(null);
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  const { categories, total, scored, baselineScore, score, regressions, counts } =
    computeStats(suite, results);
  const estimate = suite.estimate ?? { costUsd: 0, seconds: 0 };
  const cost = phase === "idle" ? estimate.costUsd : Object.values(results).reduce((a, r) => a + (r.costUsd ?? 0), 0) || (scored / Math.max(1, total)) * 3.02;
  const seconds = phase === "idle" ? estimate.seconds : phase === "done" ? 190 : (scored / Math.max(1, total)) * 190;

  const finish = useCallback(
    (final: Record<string, EvalCaseResult>, simulated: boolean) => {
      setPhase("done");
      setRunning(new Set());
      const p = Object.values(final).filter((r) => r.outcome === "pass").length;
      const s = total ? (p / total) * 100 : 0;
      const reg = suite.cases.filter((c) => isRegression(c, final[c.id])).length;
      const imp = suite.cases.filter((c) => isImproved(c, final[c.id])).length;
      setSelectedRun(Math.min(7, runs.length));
      setAnnounce(
        `Run finished. Score ${s.toFixed(1)} percent, ${s >= baselineScore ? "up" : "down"} ${Math.abs(s - baselineScore).toFixed(1)} points against ${suite.baseline.version}. ${reg} regressions, ${imp} improved.${simulated ? ` ${labels.simulatedRun}` : ""}`,
      );
    },
    [suite, total, baselineScore, runs.length, labels.simulatedRun],
  );

  const start = useCallback(async () => {
    setPhase("running");
    setResults({});
    setRunning(new Set());
    setOpenId(null);
    setVisible(5);
    setTriaged({});
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    const acc: Record<string, EvalCaseResult> = {};
    const push = (r: EvalCaseResult) => {
      acc[r.caseId] = r;
      setResults({ ...acc });
      setRunning((prev) => {
        const next = new Set(prev);
        next.delete(r.caseId);
        return next;
      });
    };
    try {
      if (props.onRun) {
        const out = props.onRun(suite, {
          signal: ctrl.signal,
          started: (id) => setRunning((prev) => new Set(prev).add(id)),
        });
        if (out instanceof Promise) {
          (await out).forEach(push);
        } else {
          for await (const r of out) {
            if (ctrl.signal.aborted) return;
            push(r);
          }
        }
        if (!ctrl.signal.aborted) finish(acc, false);
      } else {
        // Simulated run on eight workers, sample outcomes.
        const regOrder = ["Legal threat over a refund", "Refund after partial shipment", "Refund to an expired card", "Partial refund on a bundle", "Subscription refund mid cycle", "Confirm before a destructive call"];
        const rank = (t: string) => { const i = regOrder.indexOf(t); return i === -1 ? 99 : i; };
        const queue = [...suite.cases].sort((a, b) => rank(a.title) - rank(b.title));
        let active = 0;
        const pump = () => {
          while (active < 8 && queue.length > 0 && !ctrl.signal.aborted) {
            const c = queue.shift() as (typeof queue)[number];
            active++;
            setRunning((prev) => new Set(prev).add(c.id));
            const t = setTimeout(
              () => {
                active--;
                if (ctrl.signal.aborted) return;
                push(sampleResults[c.id] ?? { caseId: c.id, outcome: c.baseline });
                if (Object.keys(acc).length >= total) finish(acc, true);
                else pump();
              },
              (regOrder.includes(c.title) ? 240 + regOrder.indexOf(c.title) * 90 : 620 + ((c.id.charCodeAt(0) * 37 + c.title.length * 53) % 420)),
            );
            timersRef.current.push(t);
          }
        };
        pump();
      }
    } catch {
      if (!ctrl.signal.aborted) {
        setPhase("failed");
        setAnnounce(labels.runFailed);
      }
    }
  }, [props, suite, total, finish, labels.runFailed]);

  const stop = useCallback(() => {
    abortRef.current?.abort();
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
    setRunning(new Set());
    setPhase(scored > 0 ? "done" : "idle");
    setAnnounce("Run stopped.");
  }, [scored]);

  useEffect(
    () => () => {
      abortRef.current?.abort();
      timersRef.current.forEach(clearTimeout);
    },
    [],
  );

  const triage = async (caseId: string, action: "expected" | "issue") => {
    try {
      const key = props.onTriage
        ? await props.onTriage(caseId, action)
        : action === "issue"
          ? "SUP-2481"
          : undefined;
      setTriaged((prev) => ({ ...prev, [caseId]: { action, key: key || undefined } }));
      const title = suite.cases.find((c) => c.id === caseId)?.title ?? caseId;
      setAnnounce(
        `${title} ${action === "expected" ? "marked as expected" : `issue ${key ?? ""} opened`}${props.onTriage ? "" : `. ${labels.simulatedTriage}`}`,
      );
    } catch {
      /* restore buttons */
    }
  };

  return (
    <div className={cn("w-full max-w-[880px] text-[13px] leading-[18.85px] tracking-[-0.065px]", props.className)}>
      <section className="mx-auto w-full max-w-[760px] overflow-hidden rounded-3xl border border-border bg-surface text-foreground max-[480px]:rounded-none max-[480px]:border-0">
        <Header suite={suite} labels={labels} total={total} phase={phase} onRunClick={phase === "running" ? stop : start} />

        <div className="border-t border-border-subtle">
          <Summary
            labels={labels}
            phase={phase}
            score={score}
            baselineScore={baselineScore}
            baselineVersion={suite.baseline.version}
            candidateVersion={suite.candidate.version}
            scored={scored}
            total={total}
            runs={runs}
            currentScore={phase === "done" ? score : null}
            selected={selectedRun}
            onSelect={setSelectedRun}
            costText={phase === "idle" ? `${labels.about} $${estimate.costUsd.toFixed(2)}` : `$${cost.toFixed(2)}`}
            timeText={phase === "idle" ? `${labels.about} ${Math.round(estimate.seconds / 60)} min` : fmtDuration(seconds)}
            estimate={phase === "idle"}
          />
        </div>

        <div className="border-t border-border-subtle">
          <Grid labels={labels} categories={categories} results={results} running={running} done={phase === "done"} baselineVersion={suite.baseline.version} openId={openId} />
        </div>

        <div className="border-t border-border-subtle">
          {phase === "failed" ? (
            <div className="flex items-center justify-center gap-3 px-5 py-6 text-[13px] text-secondary">
              {labels.runFailed}
              <button
                type="button"
                onClick={start}
                className="h-8 rounded-full border border-border px-3 font-medium text-foreground hover:bg-surface-muted"
              >
                {labels.tryAgain}
              </button>
            </div>
          ) : (
            <Cases
              labels={labels}
              cases={suite.cases}
              results={results}
              filter={filter}
              onFilter={(f) => {
                setFilter(f);
                setVisible(5);
                setOpenId(null);
              }}
              counts={counts}
              started={scored > 0}
              done={phase === "done"}
              baselineVersion={suite.baseline.version}
              candidateVersion={suite.candidate.version}
              triagedCount={Object.keys(triaged).length}
              triageTotal={regressions.length}
              openId={openId}
              onOpen={setOpenId}
              visible={visible}
              onVisible={setVisible}
              detailFor={(c) => ({
                candidate: suite.candidate,
                baseline: suite.baseline,
                judge: suite.judge,
                rubric: suite.rubric,
                triage: triaged[c.id],
                onTriage: (action) => void triage(c.id, action),
                onUndo: () =>
                  setTriaged((prev) => {
                    const next = { ...prev };
                    delete next[c.id];
                    return next;
                  }),
              })}
            />
          )}
        </div>
        <p className="sr-only" role="status" aria-live="polite">
          {announce}
        </p>
      </section>
    </div>
  );
}

export default EvalSuite;
