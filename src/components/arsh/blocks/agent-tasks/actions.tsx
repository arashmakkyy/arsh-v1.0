import {
  GitPullRequest,
  LoaderCircle,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Square,
  Trash2,
} from "lucide-react";
import { GitHubLogo } from "./brand-icons";
import { cn } from "./cn";
import type { TaskCardActions } from "./task-card";
import type { AgentTask, AgentTasksLabels, PullRequest } from "./types";

const ghostButton =
  "flex h-8 cursor-pointer items-center gap-2 rounded-[13px] border border-border bg-surface px-3 " +
  "text-[13px] leading-5 font-medium text-foreground outline-none transition-colors hover:bg-surface-muted " +
  "focus-visible:ring-2 focus-visible:ring-accent/50";
const primaryButton =
  "flex h-8 cursor-pointer items-center gap-2 rounded-[13px] px-3 text-[13px] leading-5 font-medium " +
  "text-control-thumb outline-none transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-accent/50 " +
  "bg-[light-dark(var(--accent),oklch(from_var(--accent)_max(l,min(l+0.08,0.63))_c_h))]";

export function Checks({ task, labels }: { task: AgentTask; labels: AgentTasksLabels }) {
  if (!task.checks) return null;
  const passed = task.checks === "passed";
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 text-xs leading-4 font-medium whitespace-nowrap",
        "@max-[560px]:basis-full",
        passed ? "text-success" : task.checks === "failed" ? "text-danger" : "text-muted",
      )}
    >
      {passed ? (
        <ShieldCheck size={14} aria-hidden="true" />
      ) : (
        <ShieldAlert size={14} aria-hidden="true" />
      )}
      {passed
        ? labels.checksPassed
        : task.checks === "failed"
          ? labels.checksFailed
          : labels.checksPending}
    </span>
  );
}


export function TaskActions({
  task,
  pr,
  prState,
  labels,
  actions,
}: {
  task: AgentTask;
  pr?: PullRequest;
  prState: "idle" | "creating" | "failed" | PullRequest;
  labels: AgentTasksLabels;
  actions: TaskCardActions;
}) {
  const live =
    task.status === "queued" || task.status === "setting-up" || task.status === "running";
  const archiveButton = (
    <button
      type="button"
      aria-label={labels.archive}
      onClick={() => actions.onArchive(task)}
      className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-[13px] text-muted outline-none transition-colors hover:bg-surface-muted hover:text-secondary focus-visible:ring-2 focus-visible:ring-accent/50"
    >
      <Trash2 size={15} aria-hidden="true" />
    </button>
  );
  return (
<span className="ms-auto flex shrink-0 items-center gap-1 @max-[560px]:ms-0">
  {live && (
    <button type="button" data-action="cancel" className={ghostButton} onClick={() => actions.onCancel(task)}>
      <Square size={11} aria-hidden="true" fill="currentColor" />
      {labels.cancel}
    </button>
  )}
  {(task.status === "failed" || task.status === "cancelled") && (
    <>
      <button type="button" data-action="retry" className={ghostButton} onClick={() => actions.onRetry(task)}>
        <RotateCcw size={14} aria-hidden="true" />
        {labels.retry}
      </button>
      {archiveButton}
    </>
  )}
  {task.status === "ready" && !pr && (
    <>
      <button
        type="button"
        data-action="pr"
        disabled={prState === "creating"}
        className={cn(primaryButton, prState === "creating" && "cursor-wait opacity-80")}
        onClick={() => actions.onCreatePullRequest(task)}
      >
        {prState === "creating" ? (
          <LoaderCircle size={14} aria-hidden="true" className="animate-spin" />
        ) : (
          <GitPullRequest size={14} aria-hidden="true" />
        )}
        {prState === "creating"
          ? labels.creatingPullRequest
          : prState === "failed"
            ? labels.tryAgain
            : labels.createPullRequest}
      </button>
      {archiveButton}
    </>
  )}
  {pr && (
    <>
      {pr.url ? (
        <a
          href={pr.url}
          target="_blank"
          rel="noreferrer"
          className="flex h-8 items-center gap-2 rounded-[13px] px-2 text-[13px] leading-5 font-medium text-foreground outline-none hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-accent/50"
        >
          <span className="inline-flex text-secondary">
            <GitHubLogo size={14} />
          </span>
          <bdi dir="ltr">
            {pr.state === "merged"
              ? labels.pullRequestMerged(pr.number)
              : labels.pullRequestOpen(pr.number)}
          </bdi>
        </a>
      ) : (
        <span className="flex h-8 items-center gap-2 px-2 text-[13px] leading-5 font-medium text-foreground">
          <span className="inline-flex text-secondary">
            <GitHubLogo size={14} />
          </span>
          <bdi dir="ltr">
            {pr.state === "merged"
              ? labels.pullRequestMerged(pr.number)
              : labels.pullRequestOpen(pr.number)}
          </bdi>
        </span>
      )}
      {archiveButton}
    </>
  )}
</span>
  );
}
