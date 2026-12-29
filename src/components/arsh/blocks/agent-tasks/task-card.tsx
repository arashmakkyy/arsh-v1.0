import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ChevronDown, GitBranch } from "lucide-react";
import { GitHubLogo } from "./brand-icons";
import { cn } from "./cn";
import { formatDuration, spokenDuration } from "./labels";
import { motionTokens, pickTransition } from "./motion";
import { DiffStat, LiveStep, ModelMark, StatusPill } from "./parts";
import { Checks, TaskActions } from "./actions";
import { TaskDetails } from "./details";
import type { AgentModel, AgentTask, AgentTasksLabels, PullRequest } from "./types";

export interface TaskCardActions {
  onToggle: (task: AgentTask) => void;
  onCancel: (task: AgentTask) => void;
  onRetry: (task: AgentTask) => void;
  onArchive: (task: AgentTask) => void;
  onCreatePullRequest: (task: AgentTask) => void;
}

export function TaskCard({
  task,
  model,
  now,
  open,
  flash,
  divider,
  prState,
  labels,
  actions,
}: {
  task: AgentTask;
  model?: AgentModel;
  now: number;
  open: boolean;
  flash: boolean;
  divider: boolean;
  prState: "idle" | "creating" | "failed" | PullRequest;
  labels: AgentTasksLabels;
  actions: TaskCardActions;
}) {
  const reduced = useReducedMotion();
  const live = task.status === "queued" || task.status === "setting-up" || task.status === "running";
  const elapsed = ((task.finishedAt ?? now) - task.startedAt) / 1000;
  const files = task.files ?? [];
  const added = files.reduce((sum, file) => sum + file.added, 0);
  const removed = files.reduce((sum, file) => sum + file.removed, 0);
  const pr = task.pullRequest ?? (typeof prState === "object" ? prState : undefined);
  const detailsId = `agent-task-details-${task.id}`;

  return (
    <motion.li
      data-task-id={task.id}
      layout={!reduced}
      initial={reduced ? { opacity: 0 } : { opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: "auto" }}
      exit={reduced ? { opacity: 0 } : { opacity: 0, height: 0 }}
      transition={pickTransition(reduced, motionTokens.spring.smooth)}
      className={cn(
        "overflow-hidden rounded-2xl",
        divider && "border-t border-border-subtle",
        open && "bg-[color-mix(in_oklab,var(--surface-muted)_75%,var(--surface))]",
        flash && "bg-[color-mix(in_oklab,var(--accent)_6%,var(--surface))]",
      )}
    >
      <div className="px-3.5 pt-3.5 pb-3">
        <button
          type="button"
          aria-expanded={open}
          aria-controls={detailsId}
          onClick={() => actions.onToggle(task)}
          className="flex w-full cursor-pointer flex-col gap-1 rounded-lg text-start outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
        >
          <span className="flex w-full items-start gap-2.5">
            <span className="min-w-0 flex-1 text-[13px] leading-5 font-medium text-foreground">
              <bdi dir="auto">{task.title}</bdi>
            </span>
            <span className="shrink-0 text-xs leading-5 text-muted tabular-nums">
              <bdi dir="ltr">{formatDuration(elapsed)}</bdi>
              <span className="sr-only">
                , {live ? "running for" : "took"} {spokenDuration(elapsed)}
              </span>
            </span>
            <ChevronDown
              size={14}
              aria-hidden="true"
              className={cn("mt-[3px] shrink-0 text-muted transition-transform", open && "rotate-180")}
            />
          </span>
          <span className="flex w-full flex-wrap items-center gap-x-3 gap-y-0.5 text-xs leading-[18px] text-muted">
            <span className="inline-flex shrink-0 items-center gap-1.5">
              <span className="inline-flex text-secondary">
                <GitHubLogo size={12} />
              </span>
              <bdi dir="ltr">{task.repo}</bdi>
            </span>
            <span className="inline-flex min-w-0 items-center gap-1.5 @max-[520px]:order-3 @max-[520px]:basis-full">
              <GitBranch size={12} aria-hidden="true" className="shrink-0" />
              <span className="truncate">
                <bdi dir="ltr">{task.branch}</bdi>
              </span>
            </span>
            {model && (
              <span className="inline-flex shrink-0 items-center gap-1.5">
                <ModelMark provider={model.provider} />
                <bdi dir="ltr">{model.short}</bdi>
              </span>
            )}
          </span>
        </button>

        <div className="mt-1.5 flex min-h-8 flex-wrap items-center gap-x-3 gap-y-2">
          {task.status === "queued" && (
            <>
              <StatusPill kind="queued" label={labels.queued} />
              <span className="text-xs leading-4 text-muted">{labels.waitingForRunner}</span>
            </>
          )}
          {task.status === "setting-up" && (
            <LiveStep text={task.step ?? labels.settingUp} label={labels.settingUp} />
          )}
          {task.status === "running" && (
            <LiveStep text={task.step ?? labels.running} label={labels.running} />
          )}
          {(task.status === "ready" || task.status === "merged") && (
            <>
              <StatusPill
                kind={task.status === "ready" ? "ready" : "merged"}
                label={task.status === "ready" ? labels.ready : labels.merged}
              />
              {files.length > 0 && (
                <DiffStat added={added} removed={removed} fileCount={files.length} labels={labels} />
              )}
              <Checks task={task} labels={labels} />
            </>
          )}
          {task.status === "failed" && (
            <>
              <StatusPill kind="failed" label={labels.failed} />
              {task.error && (
                <span className="min-w-0 text-xs leading-4 text-secondary">
                  <bdi dir="ltr">{task.error}</bdi>
                </span>
              )}
            </>
          )}
          {task.status === "cancelled" && <StatusPill kind="cancelled" label={labels.cancelled} />}

          <TaskActions
            task={task}
            pr={pr}
            prState={prState}
            labels={labels}
            actions={actions}
          />
        </div>

        <AnimatePresence initial={false}>
          {open && (
            <motion.div
              id={detailsId}
              initial={reduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={reduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
              transition={pickTransition(reduced, motionTokens.spring.smooth)}
              className="overflow-hidden"
            >
              <TaskDetails task={task} labels={labels} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.li>
  );
}
