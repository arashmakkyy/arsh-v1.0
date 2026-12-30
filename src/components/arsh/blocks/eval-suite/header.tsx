import { Play, RotateCcw, Square } from "lucide-react";
import { cn } from "./cn";
import { ModelChip } from "./parts";
import type { EvalSuiteData, EvalSuiteLabels } from "./types";

export function Header({
  suite,
  labels,
  total,
  phase,
  onRunClick,
}: {
  suite: EvalSuiteData;
  labels: EvalSuiteLabels;
  total: number;
  phase: "idle" | "running" | "done" | "failed";
  onRunClick: () => void;
}) {
  const runLabel =
    phase === "running" ? labels.stop : phase === "idle" ? labels.run : labels.runAgain;
  const RunIcon = phase === "running" ? Square : phase === "idle" ? Play : RotateCcw;
  return (
<header className="ps-[22px] pe-5 pt-[18px] pb-4 max-[480px]:ps-[18px] max-[480px]:pe-4">
  <div className="grid grid-cols-[1fr_auto] gap-x-4">
    <h2 className="font-[family-name:var(--font-display)] text-[15px] leading-[16.5px] font-medium tracking-[-0.45px]">
      {suite.name}
    </h2>
    <button
      type="button"
      aria-label={`${runLabel}, ${total} cases`}
      onClick={onRunClick}
      className={cn(
        "min-[481px]:row-span-2 flex h-8 w-[112px] shrink-0 items-center justify-center gap-1.5 self-center rounded-[13px] text-[13px] font-medium tracking-normal transition-colors ",
        phase === "running"
          ? "border border-border bg-surface text-foreground hover:bg-surface-muted"
          : "text-white",
      )}
      style={
        phase === "running"
          ? undefined
          : {
              backgroundColor:
                "light-dark(var(--accent), oklch(from var(--accent) max(l, min(l + 0.08, 0.63)) c h))",
            }
      }
    >
      <RunIcon
        size={phase === "running" ? 11 : 14}
        strokeWidth={1.5}
        aria-hidden
        fill={phase === "running" ? "currentColor" : "none"}
      />
      {runLabel}
    </button>
    <p className="col-start-1 mt-0.5 flex items-center gap-1.5 text-[13px] whitespace-nowrap text-secondary max-[480px]:col-span-2">
        <bdi dir="ltr">
          {suite.candidate.version} {labels.against} {suite.baseline.version}
        </bdi>
        <span aria-hidden className="text-muted">·</span>
        <bdi dir="ltr">
          {total} {labels.testCases}
        </bdi>
    </p>
  </div>
  <div className="mt-3.5 flex flex-wrap items-center gap-x-2 gap-y-2 text-xs text-secondary max-[480px]:hidden">
    <ModelChip model={suite.candidate.model} version={suite.candidate.version} />
    <span>{labels.against}</span>
    <ModelChip model={suite.baseline.model} version={suite.baseline.version} />
    <span aria-hidden className="size-[3px] rounded-full bg-border-strong" />
    <span className="flex items-center gap-2">
      {labels.judge}
      <ModelChip model={suite.judge} />
    </span>
  </div>
  <div className="mt-3.5 hidden grid-cols-[44px_1fr] items-center gap-y-2 text-xs text-secondary max-[480px]:grid">
    <span><bdi dir="ltr">{suite.candidate.version}</bdi></span>
    <span><ModelChip model={suite.candidate.model} /></span>
    <span><bdi dir="ltr">{suite.baseline.version}</bdi></span>
    <span><ModelChip model={suite.baseline.model} /></span>
    <span>{labels.judge}</span>
    <span><ModelChip model={suite.judge} /></span>
  </div>
</header>
  );
}
