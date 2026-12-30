import { ArrowRight, ChevronDown } from "lucide-react";
import { useRef } from "react";
import { cn } from "./cn";
import { Detail, type DetailProps } from "./detail";
import { Mini } from "./parts";
import type {
  EvalCase,
  EvalCaseResult,
  EvalFilter,
  EvalSuiteLabels,
} from "./types";
import { isImproved, isRegression } from "./types";

const FILTERS: EvalFilter[] = ["all", "failed", "regressions", "improved"];
const PAGE = 5;

export interface CasesProps {
  labels: EvalSuiteLabels;
  cases: EvalCase[];
  results: Record<string, EvalCaseResult>;
  filter: EvalFilter;
  onFilter: (f: EvalFilter) => void;
  counts: Record<EvalFilter, number>;
  started: boolean;
  done: boolean;
  baselineVersion: string;
  candidateVersion: string;
  triagedCount: number;
  triageTotal: number;
  openId: string | null;
  onOpen: (id: string | null) => void;
  visible: number;
  onVisible: (n: number) => void;
  detailFor: (c: EvalCase, r: EvalCaseResult) => Omit<DetailProps, "labels" | "evalCase" | "result">;
}

export function Cases(p: CasesProps) {
  const { labels } = p;
  const segRef = useRef<HTMLDivElement>(null);
  const filtered = p.cases.filter((c) => {
    const r = p.results[c.id];
    if (p.filter === "all") return true;
    if (!r) return false;
    if (p.filter === "failed") return r.outcome !== "pass";
    if (p.filter === "regressions") return isRegression(c, r);
    return isImproved(c, r);
  });
  const arrival = new Map(Object.keys(p.results).map((id, i) => [id, i]));
  const ordered =
    p.filter === "regressions" || p.filter === "improved"
      ? [...filtered].sort((a, b) => (arrival.get(a.id) ?? 0) - (arrival.get(b.id) ?? 0))
      : filtered;
  const shown = ordered.slice(0, p.visible);
  const name = (f: EvalFilter) =>
    f === "all"
      ? labels.all
      : f === "failed"
        ? labels.failed
        : f === "regressions"
          ? labels.regressions
          : labels.improved;

  const onSegKey = (e: React.KeyboardEvent) => {
    const idx = FILTERS.indexOf(p.filter);
    const rtl = segRef.current
      ? getComputedStyle(segRef.current).direction === "rtl"
      : false;
    let next: number | null = null;
    if (e.key === (rtl ? "ArrowLeft" : "ArrowRight")) next = Math.min(3, idx + 1);
    else if (e.key === (rtl ? "ArrowRight" : "ArrowLeft")) next = Math.max(0, idx - 1);
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = 3;
    if (next === null) return;
    e.preventDefault();
    p.onFilter(FILTERS[next] as EvalFilter);
    segRef.current
      ?.querySelectorAll<HTMLButtonElement>("[role='radio']")
      [next]?.focus();
  };

  return (
    <div className="px-5 pt-3.5 pb-2.5 max-[480px]:px-4">
      <div className="flex items-center gap-3">
        <div
          ref={segRef}
          role="radiogroup"
          aria-label="Filter cases"
          onKeyDown={onSegKey}
          className="flex rounded-full border border-border p-[2px]"
        >
          {FILTERS.map((f) => {
            const active = p.filter === f;
            return (
              <button
                key={f}
                type="button"
                role="radio"
                aria-checked={active}
                tabIndex={active ? 0 : -1}
                onClick={() => p.onFilter(f)}
                className={cn(
                  "flex h-[30px] items-center gap-1.5 rounded-full px-3 text-[13px] whitespace-nowrap capitalize transition-colors",
                  active
                    ? "bg-accent/10 font-normal text-accent"
                    : "text-muted hover:text-foreground",
                )}
              >
                {name(f)}
                {p.started || f === "all" ? (
                  <span className="text-xs tabular-nums max-[480px]:hidden">
                    {p.counts[f]}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
        {p.done && p.triageTotal > 0 ? (
          <span className="ms-auto text-xs text-muted tabular-nums">
            <bdi dir="ltr">
              {p.triagedCount} of {p.triageTotal} {labels.triaged}
            </bdi>
          </span>
        ) : null}
      </div>

      {!p.started ? (
        <p className="mt-2 px-2 pt-[22px] pb-5 text-center text-[13px] text-muted">
          <bdi dir="auto">
            {labels.emptyBefore.replace("{version}", p.baselineVersion)}
          </bdi>
        </p>
      ) : filtered.length === 0 ? (
        <p className="mt-2 px-2 pt-[22px] pb-5 text-center text-[13px] text-muted">
          <bdi dir="auto">{labels.emptyNone}</bdi>
        </p>
      ) : (
        <>
          <ul className="mt-2">
            {shown.map((c) => {
              const r = p.results[c.id];
              const open = p.openId === c.id;
              const hasDetail = !!c.input && !!r;
              const regression = isRegression(c, r);
              const improved = isImproved(c, r);
              const rowInner = (
                <>
                  <span className="flex shrink-0 items-center gap-[5px]" aria-hidden>
                    <Mini state={c.baseline} />
                    <ArrowRight
                      size={11}
                      strokeWidth={1.5}
                      className="text-muted rtl:-scale-x-100"
                    />
                    {r ? (
                      <Mini state={regression ? "regression" : r.outcome} />
                    ) : (
                      <Mini state="pending" />
                    )}
                  </span>
                  <span className="min-w-0 flex-1 truncate text-start text-[13px]">
                    <bdi dir="auto">{c.title}</bdi>
                    <span className="sr-only">
                      {`. ${c.category}. ${p.baselineVersion} ${c.baseline}, ${p.candidateVersion} ${r?.outcome ?? "pending"}${regression ? ", regression" : improved ? ", improved" : ""}`}
                    </span>
                  </span>
                  <span className="shrink-0 text-xs text-muted max-[480px]:hidden">
                    {c.category}
                  </span>
                  {hasDetail ? (
                    <ChevronDown
                      size={14}
                      strokeWidth={1.5}
                      aria-hidden
                      className={cn(
                        "shrink-0 text-muted transition-transform duration-300",
                        open && "rotate-180",
                      )}
                    />
                  ) : (
                    <span className="w-[14px] shrink-0" />
                  )}
                </>
              );
              return (
                <li key={c.id}>
                  {hasDetail ? (
                    <button
                      type="button"
                      aria-expanded={open}
                      aria-controls={`eval-detail-${c.id}`}
                      onClick={() => p.onOpen(open ? null : c.id)}
                      className={cn(
                        "-mx-2 flex h-10 w-[calc(100%+16px)] items-center gap-3 rounded-xl px-2",
                        open ? "bg-surface-muted" : "hover:bg-surface-muted/60",
                      )}
                    >
                      {rowInner}
                    </button>
                  ) : (
                    <div className="-mx-2 flex h-10 items-center gap-3 px-2">{rowInner}</div>
                  )}
                  {open && r ? (
                    <div id={`eval-detail-${c.id}`} role="region" aria-label={c.title}>
                      <Detail labels={labels} evalCase={c} result={r} {...p.detailFor(c, r)} />
                    </div>
                  ) : null}
                </li>
              );
            })}
          </ul>
          {filtered.length > PAGE ? (
            <div className="flex h-9 items-center justify-center">
              <button
                type="button"
                onClick={() =>
                  p.onVisible(p.visible >= filtered.length ? PAGE : p.visible + PAGE)
                }
                className="flex h-8 items-center gap-1 rounded-full px-3 text-[13px] text-secondary hover:bg-surface-muted"
              >
                {p.visible >= filtered.length
                  ? labels.showFewer
                  : labels.showMore.replace(
                      "{count}",
                      String(Math.min(PAGE, filtered.length - p.visible)),
                    )}
                <ChevronDown
                  size={13}
                  strokeWidth={1.5}
                  aria-hidden
                  className={cn(p.visible >= filtered.length && "rotate-180")}
                />
              </button>
            </div>
          ) : null}
        </>
      )}
    </div>
  );
}
