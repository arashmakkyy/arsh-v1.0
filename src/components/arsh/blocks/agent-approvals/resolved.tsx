import { Check, ChevronRight, X } from "lucide-react";
import { RollingNumber, ToolMark, clockTime, tonePillStyle } from "./marks";
import type { AgentApprovalsLabels, ResolvedEntry } from "./types";

function OutcomePill({ entry, labels }: { entry: ResolvedEntry; labels: AgentApprovalsLabels }) {
  const tone =
    entry.outcome === "denied" ? "var(--danger)" : entry.outcome === "allowed" ? "var(--info)" : "var(--success)";
  const text =
    entry.outcome === "denied"
      ? labels.denied
      : entry.outcome === "allowed"
        ? labels.allowedByRule
        : entry.edited
          ? labels.approvedWithEdits
          : labels.approved;
  return (
    <span
      className="inline-flex h-[22px] items-center gap-1 rounded-full border px-2 text-xs font-medium leading-4"
      style={tonePillStyle(tone)}
    >
      {entry.outcome === "denied" ? <X size={12} aria-hidden /> : <Check size={12} aria-hidden />}
      {text}
    </span>
  );
}

export function ResolvedLog({
  entries,
  labels,
}: {
  entries: ResolvedEntry[];
  labels: AgentApprovalsLabels;
}) {
  return (
    <ul className="px-1 pb-1 pt-2">
      {entries.map((entry) => (
        <li key={entry.id} className="flex items-start gap-2.5 px-2 py-2">
          <span className="mt-0.5 shrink-0">
            <ToolMark brand={entry.tool.brand} size={15} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[13px] text-foreground" title={entry.summary}>
              <bdi dir="auto">{entry.summary}</bdi>
            </span>
            <span className="mt-1 flex flex-wrap items-center gap-1.5">
              <OutcomePill entry={entry} labels={labels} />
              <span className="text-xs text-muted">
                {entry.outcome === "allowed" ? (
                  <bdi dir="auto">{entry.decidedBy}</bdi>
                ) : (
                  <>
                    {labels.by} <bdi dir="auto">{entry.decidedBy}</bdi>
                  </>
                )}
              </span>
            </span>
          </span>
          <time className="shrink-0 text-xs tabular-nums text-muted" dateTime={entry.decidedAt}>
            <bdi dir="ltr">{clockTime(entry.decidedAt)}</bdi>
          </time>
        </li>
      ))}
    </ul>
  );
}

export function ResolvedToggle({
  count,
  open,
  labels,
  onToggle,
}: {
  count: number;
  open: boolean;
  labels: AgentApprovalsLabels;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      aria-expanded={open}
      aria-controls="agent-approvals-resolved"
      onClick={onToggle}
      className={`flex h-8 items-center gap-1.5 rounded-[13px] px-3 text-[13px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-accent ${
        open ? "bg-surface-muted text-foreground" : "text-secondary hover:bg-surface-muted"
      }`}
    >
      <ChevronRight
        size={14}
        aria-hidden
        className={`text-muted transition-transform duration-300 rtl:-scale-x-100 ${open ? "rotate-90 rtl:rotate-90" : ""}`}
      />
      {labels.resolved}
      <span className="text-muted" aria-hidden>
        ·
      </span>
      <RollingNumber value={count} height={19} />
    </button>
  );
}
