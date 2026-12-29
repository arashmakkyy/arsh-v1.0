import { Check, Info } from "lucide-react";
import { cn } from "./cn";
import { ACCENT_BG, SECTION_LABEL } from "./parts";
import { fill, type AiSetupWizardLabels, type WizardSource } from "./types";
import type { SourceState } from "./use-wizard";

const fmt = (n: number) => n.toLocaleString("en-US");

export function SourcesStep({
  sources,
  sourceState,
  connectedCount,
  labels,
  onConnect,
}: {
  sources: WizardSource[];
  sourceState: Record<string, SourceState>;
  connectedCount: number;
  labels: AiSetupWizardLabels;
  onConnect: (source: WizardSource) => void;
}) {
  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <span className={SECTION_LABEL}>{labels.sources}</span>
        <span className="text-xs leading-4 text-muted">
          <bdi dir="ltr">
            {fill(labels.connectedOf, { connected: connectedCount, total: sources.length })}
          </bdi>
        </span>
      </div>
      <ul className="mt-2">
        {sources.map((source) => {
          const state = sourceState[source.id] ?? { status: "idle" as const, progress: 0 };
          const syncedCount = Math.round(source.count * state.progress);
          const meta =
            state.status === "synced"
              ? `${fmt(source.count)} ${source.unit} synced`
              : state.status === "syncing"
                ? `${fmt(syncedCount)} of ${fmt(source.count)} ${source.unit}`
                : state.status === "connecting"
                  ? labels.connecting
                  : state.status === "error"
                    ? state.error
                    : `${fmt(source.count)} ${source.unit}`;
          return (
            <li key={source.id} className="relative flex h-14 items-center gap-3 px-2">
              <span className="flex size-5 shrink-0 items-center justify-center text-foreground">
                {source.mark}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[13px] leading-5 font-medium">
                  <bdi dir="ltr">{source.name}</bdi>
                </span>
                <span
                  className={cn(
                    "block truncate text-xs leading-4",
                    state.status === "error" ? "text-danger" : "text-muted",
                  )}
                >
                  <bdi dir="ltr">{meta}</bdi>
                </span>
              </span>
              <span className="flex w-24 shrink-0 items-center justify-end">
                {state.status === "synced" ? (
                  <span className="inline-flex h-6 items-center gap-1 rounded-full border border-[color-mix(in_oklab,var(--success)_30%,transparent)] bg-[color-mix(in_oklab,var(--success)_10%,transparent)] px-2.5 text-xs leading-4 font-medium text-success">
                    <Check className="size-3.5" aria-hidden />
                    {labels.synced}
                  </span>
                ) : state.status === "syncing" || state.status === "connecting" ? (
                  <span className="pe-2 text-[13px] leading-5 text-secondary tabular-nums">
                    {Math.round(state.progress * 100)}%
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => onConnect(source)}
                    className="h-8 cursor-pointer rounded-[13px] border border-border-subtle bg-surface px-3 text-[13px] leading-[18.85px] font-medium transition-colors outline-none hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                  >
                    {state.status === "error" ? labels.retry : labels.connect}
                  </button>
                )}
              </span>
              {state.status === "syncing" ? (
                <span
                  aria-hidden
                  className={cn("absolute bottom-0 start-0 h-0.5", ACCENT_BG)}
                  style={{ width: `${state.progress * 100}%` }}
                />
              ) : null}
            </li>
          );
        })}
      </ul>
      <p className="mt-3 flex items-center gap-1.5 ps-0.5 text-xs leading-4 text-muted">
        <Info className="size-3.5 shrink-0" aria-hidden />
        <bdi dir="ltr">{labels.readOnly}</bdi>
      </p>
    </div>
  );
}

