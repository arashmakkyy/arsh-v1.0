import { Check, FileMinus2, FilePen, FilePlus2, LoaderCircle, X } from "lucide-react";
import { formatDuration } from "./labels";
import type { AgentTask, AgentTasksLabels } from "./types";

export function TaskDetails({ task, labels }: { task: AgentTask; labels: AgentTasksLabels }) {
  const steps = task.steps ?? [];
  const files = task.files ?? [];
  const stepIcon = (state: string) =>
    state === "done" ? (
      <Check size={12} aria-hidden="true" className="mt-[5px] shrink-0 text-muted" />
    ) : state === "failed" ? (
      <X size={12} aria-hidden="true" className="mt-[5px] shrink-0 text-danger" />
    ) : (
      <LoaderCircle size={12} aria-hidden="true" className="mt-[5px] shrink-0 animate-spin text-accent" />
    );
  const stepWord = (state: string) =>
    state === "done"
      ? labels.stepDone
      : state === "failed"
        ? labels.stepFailed
        : state === "active"
          ? labels.stepActive
          : labels.stepPending;
  const fileIcon = (state: string) =>
    state === "added" ? (
      <FilePlus2 size={13} aria-hidden="true" className="mt-[4px] shrink-0 text-success" />
    ) : state === "deleted" ? (
      <FileMinus2 size={13} aria-hidden="true" className="mt-[4px] shrink-0 text-danger" />
    ) : (
      <FilePen size={13} aria-hidden="true" className="mt-[4px] shrink-0 text-muted" />
    );
  return (
    <div className="grid gap-x-7 gap-y-4 pt-3 @min-[600px]:grid-cols-2">
      <section aria-label={labels.steps}>
        <h3 className="text-xs leading-5 font-medium text-foreground">{labels.steps}</h3>
        <ol className="mt-1">
          {steps.map((step, index) => (
            <li key={`${step.text}-${index}`} className="flex items-start gap-2 py-[2px]">
              {stepIcon(step.state)}
              <span className="min-w-0 flex-1 text-xs leading-5 text-secondary">
                <span className="sr-only">{stepWord(step.state)}: </span>
                <bdi dir="ltr">{step.text}</bdi>
                {step.detail && (
                  <span className="block truncate font-mono text-[11px] leading-4 text-danger">
                    <bdi dir="ltr">{step.detail}</bdi>
                  </span>
                )}
              </span>
              {step.seconds !== undefined && (
                <span className="shrink-0 text-xs leading-5 text-muted tabular-nums">
                  <bdi dir="ltr">{formatDuration(step.seconds)}</bdi>
                </span>
              )}
            </li>
          ))}
        </ol>
      </section>
      {files.length > 0 && (
        <section aria-label={labels.changedFiles}>
          <h3 className="text-xs leading-5 font-medium text-foreground">
            {labels.changedFiles}{" "}
            <span className="font-normal text-muted tabular-nums">{files.length}</span>
          </h3>
          <ul className="mt-1">
            {files.map(file => {
              const slash = file.path.lastIndexOf("/");
              const dir = slash >= 0 ? file.path.slice(0, slash + 1) : "";
              const name = slash >= 0 ? file.path.slice(slash + 1) : file.path;
              return (
                <li key={file.path} className="flex items-start gap-2 py-[2px]">
                  {fileIcon(file.state)}
                  <span className="min-w-0 flex-1 truncate font-mono text-xs leading-5">
                    <span className="sr-only">
                      {file.state === "added"
                        ? labels.fileAdded
                        : file.state === "deleted"
                          ? labels.fileDeleted
                          : labels.fileModified}
                      :{" "}
                    </span>
                    <bdi dir="ltr">
                      <span className="text-muted">{dir}</span>
                      <span className="text-foreground">{name}</span>
                    </bdi>
                  </span>
                  <span className="flex shrink-0 gap-2 font-mono text-xs leading-5 tabular-nums">
                    <bdi dir="ltr" className="text-success">
                      +{file.added}
                    </bdi>
                    <bdi dir="ltr" className="text-danger">
                      −{file.removed}
                    </bdi>
                  </span>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </div>
  );
}

