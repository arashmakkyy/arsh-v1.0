import { Bar, Cell, Delta, GhostKey, Mini, type CellState } from "./parts";
import type { EvalCase, EvalCaseResult, EvalSuiteLabels } from "./types";
import { isRegression } from "./types";

export interface CategoryStat {
  name: string;
  cases: EvalCase[];
  passed: number;
  failed: number;
  errors: number;
  scored: number;
  baselinePassed: number;
}

export function Grid({
  labels,
  categories,
  results,
  running,
  done,
  baselineVersion,
  openId,
}: {
  labels: EvalSuiteLabels;
  categories: CategoryStat[];
  results: Record<string, EvalCaseResult>;
  running: Set<string>;
  done: boolean;
  baselineVersion: string;
  openId?: string | null;
}) {
  const totals = categories.reduce(
    (a, c) => ({
      passed: a.passed + c.passed,
      failed: a.failed + c.failed,
      errors: a.errors + c.errors,
      regressions:
        a.regressions + c.cases.filter((cs) => isRegression(cs, results[cs.id])).length,
    }),
    { passed: 0, failed: 0, errors: 0, regressions: 0 },
  );
  const started = totals.passed + totals.failed + totals.errors > 0;

  return (
    <div className="ps-[22px] pe-5 max-[480px]:ps-[18px] max-[480px]:pe-4 pt-[18px] pb-[14px]">
      <div className="flex flex-col gap-[10px] max-[480px]:gap-4">
        {categories.map((cat) => {
          const total = cat.cases.length;
          const pct = total ? (cat.passed / total) * 100 : 0;
          const basePct = total ? (cat.baselinePassed / total) * 100 : 0;
          const delta = pct - basePct;
          const summary =
            cat.scored === 0
              ? `${cat.name}: ${total} cases, not run. ${baselineVersion} passed ${cat.baselinePassed}.`
              : `${cat.name}: ${cat.passed} of ${total} passed, ${cat.failed} failed, ${cat.errors} errors. ${Math.round(pct)} percent, ${delta >= 0 ? "up" : "down"} ${Math.abs(delta).toFixed(1)} points against ${baselineVersion}.`;
          return (
            <div
              key={cat.name}
              role="img"
              aria-label={summary}
              className="flex items-center max-[680px]:flex-wrap"
            >
              <span className="w-[84px] shrink-0 text-[13px] max-[680px]:w-auto max-[680px]:flex-1">
                {cat.name}
              </span>
              <span className="ms-4 flex w-[432px] shrink-0 flex-wrap gap-[3px] max-[680px]:order-3 max-[680px]:ms-0 max-[680px]:mt-2 max-[680px]:w-full max-[480px]:gap-[4px]">
                {cat.cases.map((cs) => {
                  const r = results[cs.id];
                  const state: CellState = !r
                    ? running.has(cs.id)
                      ? "running"
                      : "pending"
                    : isRegression(cs, r)
                      ? "regression"
                      : r.outcome;
                  return (
                    <Cell
                      key={cs.id}
                      state={state}
                      selected={openId === cs.id}
                      className="size-[15.1px] max-[480px]:size-[23.3px]"
                    />
                  );
                })}
              </span>
              <span className="ms-auto flex shrink-0 items-center">
                <Bar
                  pct={pct}
                  ghostPct={basePct}
                  tone={done ? (delta >= 0 ? "up" : "down") : "accent"}
                  className="w-[60px] max-[480px]:w-[44px]"
                />
                <span className="ms-2.5 w-[38px] text-[13px] tabular-nums max-[480px]:ms-2 max-[480px]:w-9">
                  {cat.scored === 0 ? (
                    <span className="text-muted">–</span>
                  ) : (
                    <bdi dir="ltr">{Math.round(pct)}%</bdi>
                  )}
                </span>
                <span className="ms-2.5 w-[50px] text-[13px] max-[480px]:ms-2 max-[480px]:w-12">
                  {done ? <Delta value={delta} /> : null}
                </span>
              </span>
            </div>
          );
        })}
      </div>

      <div className="mt-4 flex h-[22px] flex-wrap items-center gap-x-4 gap-y-1 text-xs text-secondary">
        {started ? (
          <>
            <LegendItem state="pass" text={`${totals.passed} ${labels.passed}`} />
            <LegendItem state="fail" text={`${totals.failed} ${labels.failed}`} />
            <LegendItem state="error" text={`${totals.errors} ${labels.errors}`} />
            <LegendItem
              state="regression"
              text={`${totals.regressions} ${labels.regressions}`}
            />
          </>
        ) : (
          <>
            <LegendItem state="pass" text={labels.pass} />
            <LegendItem state="fail" text={labels.fail} />
            <LegendItem state="error" text={labels.error} />
            <LegendItem state="regression" text={labels.regression} />
          </>
        )}
        <span className="flex items-center gap-1.5">
          <GhostKey />
          <bdi dir="ltr">{baselineVersion}</bdi>
        </span>
      </div>
    </div>
  );
}

function LegendItem({ state, text }: { state: CellState; text: string }) {
  return (
    <span className="flex items-center gap-1.5">
      <Mini state={state} />
      <bdi dir="ltr">{text}</bdi>
    </span>
  );
}
