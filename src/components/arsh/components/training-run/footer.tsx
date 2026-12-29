"use client";

import { AlertCircle, Check, Copy, LoaderCircle, Pause, Play, Rocket, RotateCcw, X } from "lucide-react";
import { ActionButton } from "./parts";
import type { TrainingRunLabels, TrainingRunProps, TrainingStatus } from "./types";

export type DeployState =
  | { phase: "idle" }
  | { phase: "deploying" }
  | { phase: "deployed"; endpoint?: string }
  | { phase: "error"; message: string };

export function RunFooter({ p, labels, status, deploy, copied, confirmCancel, onCancel, onDeploy, onCopied }: {
  p: TrainingRunProps;
  labels: TrainingRunLabels;
  status: TrainingStatus;
  deploy: DeployState;
  copied: boolean;
  confirmCancel: boolean;
  onCancel: () => void;
  onDeploy: () => void;
  onCopied: () => void;
}) {
  return (
    <footer className="-mx-5 flex items-center gap-3 border-t border-border-subtle px-5 pt-4 [@container(max-width:439px)]:-mx-4 [@container(max-width:439px)]:flex-col [@container(max-width:439px)]:items-stretch [@container(max-width:439px)]:px-4">
      <div className="flex min-w-0 flex-1 items-center gap-2 text-[13px]">
        {deploy.phase === "deployed" && deploy.endpoint ? (
          <>
            <Check size={14} aria-hidden className="shrink-0 text-[var(--tr-green)]" />
            <span className="truncate font-mono text-xs"><bdi dir="ltr">{deploy.endpoint}</bdi></span>
            <button
              type="button"
              aria-label={labels.copyEndpoint}
              onClick={() => {
                void navigator.clipboard?.writeText(deploy.endpoint!);
                onCopied();
              }}
              className="shrink-0 cursor-pointer rounded-md p-1 text-muted transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
            >
              {copied ? <Check size={14} aria-hidden /> : <Copy size={14} aria-hidden />}
            </button>
          </>
        ) : status === "failed" && p.error ? (
          <>
            <AlertCircle size={14} aria-hidden className="shrink-0 text-[var(--tr-rose)]" />
            <span className="truncate text-[var(--tr-rose)]"><bdi dir="auto">{p.error}</bdi></span>
          </>
        ) : deploy.phase === "error" ? (
          <>
            <AlertCircle size={14} aria-hidden className="shrink-0 text-[var(--tr-rose)]" />
            <span className="truncate text-[var(--tr-rose)]"><bdi dir="auto">{deploy.message}</bdi></span>
          </>
        ) : p.dataset ? (
          <>
            {p.dataset.mark && <span className="shrink-0" aria-hidden>{p.dataset.mark}</span>}
            <span className="truncate"><bdi dir="ltr">{p.dataset.name}</bdi></span>
            {p.dataset.examples != null && (
              <span className="shrink-0 text-muted tabular-nums">
                <bdi dir="ltr">{p.dataset.examples.toLocaleString("en-US")}</bdi> {labels.examples}
              </span>
            )}
          </>
        ) : null}
      </div>
      <div className="flex shrink-0 items-center gap-2 [@container(max-width:439px)]:justify-end">
        {(status === "queued" || status === "running" || status === "paused") && p.onCancel && (
          <ActionButton onClick={onCancel} danger={confirmCancel}>
            <X size={14} aria-hidden />
            {confirmCancel ? labels.confirmCancel : labels.cancel}
          </ActionButton>
        )}
        {status === "running" && p.onPause && (
          <ActionButton onClick={p.onPause}><Pause size={14} aria-hidden />{labels.pause}</ActionButton>
        )}
        {status === "paused" && p.onResume && (
          <ActionButton primary onClick={p.onResume}><Play size={14} aria-hidden />{labels.resume}</ActionButton>
        )}
        {(status === "completed" || status === "failed" || status === "cancelled") && p.onRestart && (
          <ActionButton onClick={p.onRestart}>{labels.runAgain}</ActionButton>
        )}
        {status === "failed" && p.onRetry && (
          <ActionButton primary onClick={p.onRetry}>
            <RotateCcw size={14} aria-hidden />{labels.retry}
          </ActionButton>
        )}
        {status === "completed" && p.onDeploy && deploy.phase !== "deployed" && (
          <ActionButton primary loading={deploy.phase === "deploying"} onClick={onDeploy}>
            {deploy.phase === "deploying"
              ? <LoaderCircle size={14} aria-hidden className="animate-spin motion-reduce:animate-none" />
              : <Rocket size={14} aria-hidden />}
            {deploy.phase === "deploying" ? labels.deploying
              : deploy.phase === "error" ? labels.retryDeploy : labels.deploy}
          </ActionButton>
        )}
      </div>
    </footer>  );
}
