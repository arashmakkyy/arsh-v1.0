import { Check } from "lucide-react";
import { useMemo } from "react";
import { wordDiff } from "./diff";
import { LinearLogo } from "./brand-icons";
import { cn } from "./cn";
import { Bar, Delta, GhostKey, GREEN, Glyph, mix, ModelMark, RED } from "./parts";
import type {
  EvalCase,
  EvalCaseResult,
  EvalModel,
  EvalOutcome,
  EvalSuiteLabels,
} from "./types";

function OutcomeTag({ outcome, labels }: { outcome: EvalOutcome; labels: EvalSuiteLabels }) {
  const color = outcome === "pass" ? GREEN : outcome === "fail" ? RED : "var(--warning)";
  return (
    <span
      className="inline-flex h-[22px] items-center gap-1 rounded-full ps-[5px] pe-2 text-xs font-medium"
      style={{ color, backgroundColor: mix(color, 12) }}
    >
      <Glyph state={outcome} size={9} />
      {outcome === "pass" ? labels.pass : outcome === "fail" ? labels.fail : labels.error}
    </span>
  );
}

function Pane({
  version,
  model,
  outcome,
  labels,
  children,
}: {
  version: string;
  model: EvalModel;
  outcome: EvalOutcome;
  labels: EvalSuiteLabels;
  children: React.ReactNode;
}) {
  return (
    <section className="min-w-0 flex-1 max-[560px]:w-full">
      <header className="flex h-10 items-center gap-1.5 bg-surface-muted/50 py-1.5 ps-3 pe-2">
        <ModelMark model={model} />
        <bdi dir="ltr" className="text-[13px] font-medium">
          {version}
        </bdi>
        <bdi dir="ltr" className="truncate text-[13px] text-muted">
          {model.name}
        </bdi>
        <span className="ms-auto">
          <OutcomeTag outcome={outcome} labels={labels} />
        </span>
      </header>
      <p dir="auto" className="px-3 pt-2.5 pb-3 text-[13px] leading-[18.85px]">
        {children}
      </p>
    </section>
  );
}

export interface DetailProps {
  labels: EvalSuiteLabels;
  evalCase: EvalCase;
  result: EvalCaseResult;
  candidate: { version: string; model: EvalModel };
  baseline: { version: string; model: EvalModel };
  judge: EvalModel;
  rubric: string[];
  triage?: { action: "expected" | "issue"; key?: string };
  onTriage: (action: "expected" | "issue") => void;
  onUndo: () => void;
}

export function Detail(p: DetailProps) {
  const { labels, evalCase: c, result: r } = p;
  const diff = useMemo(
    () =>
      c.baselineOutput && r.output ? wordDiff(c.baselineOutput, r.output) : null,
    [c.baselineOutput, r.output],
  );
  return (
    <div className="px-2 pt-3.5 pb-[18px]">
      <dl className="flex flex-col gap-2">
        {c.input ? (
          <div className="flex max-[560px]:flex-col">
            <dt className="w-[100px] shrink-0 text-[13px] text-secondary">{labels.input}</dt>
            <dd dir="auto" className="min-w-0 flex-1 text-[13px] leading-[18.85px]">
              {c.input}
            </dd>
          </div>
        ) : null}
        {c.expected ? (
          <div className="flex max-[560px]:flex-col">
            <dt className="w-[100px] shrink-0 text-[13px] text-secondary">{labels.expected}</dt>
            <dd dir="auto" className="min-w-0 flex-1 text-[13px] leading-[18.85px]">
              {c.expected}
            </dd>
          </div>
        ) : null}
      </dl>

      <div className="mt-[18px] flex overflow-hidden rounded-[14px] border border-border max-[560px]:flex-col">
        <Pane version={p.baseline.version} model={p.baseline.model} outcome={c.baseline} labels={labels}>
          {diff ? diff.baseline : c.baselineOutput}
        </Pane>
        <div aria-hidden className="w-px shrink-0 bg-border max-[560px]:h-px max-[560px]:w-full" />
        <Pane version={p.candidate.version} model={p.candidate.model} outcome={r.outcome} labels={labels}>
          {r.error ?? (diff ? diff.candidate : r.output)}
        </Pane>
      </div>

      {r.scores && c.baselineScores ? (
        <section className="mt-[18px] flex max-[560px]:flex-col">
          <h3 className="w-[100px] shrink-0 text-[13px] font-normal text-secondary">
            {labels.judge}
          </h3>
          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-1.5 text-[13px] text-secondary">
              <ModelMark model={p.judge} />
              <bdi dir="ltr">{p.judge.name}</bdi>
              <span className="ms-auto flex items-center gap-1.5 text-xs text-muted">
                <GhostKey />
                <bdi dir="ltr">{p.baseline.version}</bdi>
              </span>
            </p>
            <ul className="mt-3 flex flex-col gap-[9px]">
              {p.rubric.map((name, i) => {
                const score = r.scores?.[i] ?? 0;
                const base = c.baselineScores?.[i] ?? 0;
                const d = score - base;
                return (
                  <li key={name} className="flex items-center max-[480px]:flex-wrap">
                    <span className="w-[104px] shrink-0 text-[13px]">{name}</span>
                    <Bar
                      pct={(score / 5) * 100}
                      ghostPct={(base / 5) * 100}
                      tone={d >= 0 ? "up" : "down"}
                      className="min-w-0 flex-1 max-[480px]:order-4 max-[480px]:mt-1.5 max-[480px]:w-full max-[480px]:flex-none"
                    />
                    <span className="ms-3 w-10 shrink-0 text-[13px] tabular-nums">
                      <bdi dir="ltr">
                        {score} <span className="text-muted">/ 5</span>
                      </bdi>
                    </span>
                    <span className="ms-3 w-[50px] shrink-0 text-xs">
                      {d === 0 ? (
                        <span className="text-muted">{labels.same}</span>
                      ) : (
                        <Delta value={d} className="text-xs" />
                      )}
                    </span>
                  </li>
                );
              })}
            </ul>
            {r.rationale ? (
              <p dir="auto" className="mt-3.5 text-[13px] leading-[18.85px] text-secondary">
                {r.rationale}
              </p>
            ) : null}
          </div>
        </section>
      ) : null}

      <div className="mt-[18px] flex flex-wrap items-center gap-2 ps-[100px] max-[560px]:ps-0">
        {p.triage ? (
          <>
            <p className="flex items-center gap-1.5 text-[13px] text-secondary" role="status">
              <Check size={14} strokeWidth={1.5} aria-hidden style={{ color: GREEN }} />
              {p.triage.action === "expected"
                ? labels.markedExpected
                : labels.issueOpened.replace("{key}", p.triage.key ?? "")}
            </p>
            <button
              type="button"
              onClick={p.onUndo}
              className="h-8 rounded-full border border-border px-3 text-[13px] font-medium hover:bg-surface-muted"
            >
              {labels.undo}
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={() => p.onTriage("expected")}
              className="flex h-9 items-center gap-1.5 rounded-full border border-border px-3.5 text-[13px] font-medium hover:bg-surface-muted"
            >
              <Check size={14} strokeWidth={1.5} aria-hidden />
              {labels.markExpected}
            </button>
            <button
              type="button"
              onClick={() => p.onTriage("issue")}
              className={cn(
                "flex h-9 items-center gap-1.5 rounded-full border border-border px-3.5",
                "text-[13px] font-medium hover:bg-surface-muted",
              )}
            >
              <LinearLogo size={14} />
              {labels.openIssue}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
