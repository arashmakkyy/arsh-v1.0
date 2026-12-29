import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, LayoutGroup } from "motion/react";
import { cn } from "./cn";
import { Composer } from "./composer";
import { DEFAULT_LABELS } from "./labels";
import { FilterTabs } from "./filter-tabs";
import { sampleModels, sampleRepositories } from "./sample-data";
import { TaskCard } from "./task-card";
import { useDemoTasks } from "./use-tasks";
import type {
  AgentTask,
  AgentTaskFilter,
  AgentTasksProps,
  PullRequest,
  StartRequest,
} from "./types";

type PrState = "idle" | "creating" | "failed" | PullRequest;

function matches(task: AgentTask, filter: AgentTaskFilter): boolean {
  if (filter === "all") return true;
  if (filter === "running") {
    return task.status === "queued" || task.status === "setting-up" || task.status === "running";
  }
  if (filter === "review") return task.status === "ready";
  return task.status === "merged";
}

export function AgentTasks(props: AgentTasksProps) {
  const labels = { ...DEFAULT_LABELS, ...props.labels };
  const repositories = props.repositories ?? sampleRepositories;
  const models = props.models ?? sampleModels;
  const controlled = props.tasks !== undefined;
  const [announcement, setAnnouncement] = useState("");
  const demo = useDemoTasks(controlled, setAnnouncement);
  const allTasks = props.tasks ?? demo.tasks;

  const [filter, setFilter] = useState<AgentTaskFilter>(props.defaultFilter ?? "all");
  const [openId, setOpenId] = useState<string | null>(null);
  const [flashId, setFlashId] = useState<string | null>(null);
  const [prStates, setPrStates] = useState<Record<string, PrState>>({});
  const [hidden, setHidden] = useState<ReadonlySet<string>>(new Set());
  const [archived, setArchived] = useState<{ task: AgentTask; index: number } | null>(null);
  const [portalHost, setPortalHost] = useState<HTMLDivElement | null>(null);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const archiveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const visible = useMemo(() => allTasks.filter(task => !hidden.has(task.id)), [allTasks, hidden]);
  const counts = useMemo(
    () =>
      ({
        all: visible.length,
        running: visible.filter(task => matches(task, "running")).length,
        review: visible.filter(task => matches(task, "review")).length,
        merged: visible.filter(task => matches(task, "merged")).length,
      }) satisfies Record<AgentTaskFilter, number>,
    [visible],
  );
  const shown = visible.filter(task => matches(task, filter));
  const anyLive = visible.some(
    task => task.status === "queued" || task.status === "setting-up" || task.status === "running",
  );
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!anyLive) return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [anyLive]);

  const say = (message: string) =>
    setAnnouncement(controlled ? message : `${message} ${labels.simulatedNote}`);

  const focusIn = (taskId: string, selector: string) => {
    requestAnimationFrame(() => {
      rootRef.current
        ?.querySelector<HTMLElement>(`[data-task-id="${taskId}"] ${selector}`)
        ?.focus();
    });
  };

  const handleStart = async (request: StartRequest) => {
    await props.onStart?.(request);
    if (controlled) {
      say(labels.startedAnnouncement(request.prompt));
      return;
    }
    const task = demo.start(request);
    setFilter("all");
    setFlashId(task.id);
    setTimeout(() => setFlashId(null), 900);
    say(labels.startedAnnouncement(task.title));
  };

  const handleCancel = (task: AgentTask) => {
    props.onCancel?.(task);
    if (!controlled) demo.cancel(task);
    say(labels.cancelledAnnouncement(task.title));
    focusIn(task.id, '[data-action="retry"]');
  };

  const handleRetry = (task: AgentTask) => {
    props.onRetry?.(task);
    if (!controlled) demo.retry(task);
    setPrStates(current => ({ ...current, [task.id]: "idle" }));
    say(labels.retriedAnnouncement(task.title));
    focusIn(task.id, '[data-action="cancel"]');
  };

  const handleArchive = (task: AgentTask) => {
    props.onArchive?.(task);
    const index = shown.findIndex(item => item.id === task.id);
    const neighbour = shown[index + 1] ?? shown[index - 1];
    setHidden(current => new Set(current).add(task.id));
    setArchived({ task, index: visible.findIndex(item => item.id === task.id) });
    if (archiveTimer.current) clearTimeout(archiveTimer.current);
    archiveTimer.current = setTimeout(() => setArchived(null), 6000);
    say(labels.archivedAnnouncement(task.title));
    if (neighbour) focusIn(neighbour.id, "button[aria-expanded]");
  };

  const undoArchive = () => {
    if (!archived) return;
    if (archiveTimer.current) clearTimeout(archiveTimer.current);
    setHidden(current => {
      const next = new Set(current);
      next.delete(archived.task.id);
      return next;
    });
    focusIn(archived.task.id, "button[aria-expanded]");
    setArchived(null);
  };

  const handlePullRequest = async (task: AgentTask) => {
    setPrStates(current => ({ ...current, [task.id]: "creating" }));
    try {
      const pr = props.onCreatePullRequest
        ? await props.onCreatePullRequest(task)
        : await demo.simulatePullRequest();
      setPrStates(current => ({ ...current, [task.id]: pr }));
      say(labels.pullRequestAnnouncement(pr.number));
      focusIn(task.id, "button[aria-expanded]");
    } catch {
      setPrStates(current => ({ ...current, [task.id]: "failed" }));
    }
  };

  return (
    <div ref={rootRef} className={cn("@container w-full", props.className)}>
      <div
        ref={setPortalHost}
        className="rounded-[24px] border border-border bg-surface @max-[520px]:rounded-none @max-[520px]:border-0"
      >
        <div className="p-2 pb-0">
          <Composer
            repositories={repositories}
            models={models}
            labels={labels}
            portalHost={portalHost}
            onStart={handleStart}
          />
        </div>
        <div className="flex px-3 pt-3 pb-1.5">
          <FilterTabs filter={filter} counts={counts} labels={labels} onChange={setFilter} />
        </div>
        {archived && (
          <div className="mx-2 mb-1 flex items-center gap-3 rounded-2xl bg-surface-muted px-3.5 py-2.5 text-[13px] leading-5 text-secondary">
            <span className="min-w-0 flex-1 truncate">
              <bdi dir="auto">{labels.archived(archived.task.title)}</bdi>
            </span>
            <button
              type="button"
              onClick={undoArchive}
              className="shrink-0 cursor-pointer rounded-lg px-2 py-0.5 font-medium text-accent outline-none hover:bg-surface focus-visible:ring-2 focus-visible:ring-accent/50"
            >
              {labels.undo}
            </button>
          </div>
        )}
        <LayoutGroup>
          <ul className="px-2 pb-2">
            <AnimatePresence initial={false}>
              {shown.map((task, index) => (
                  <TaskCard
                    key={task.id}
                    divider={index > 0}
                    task={task}
                    model={models.find(item => item.id === task.model)}
                    now={now}
                    open={openId === task.id}
                    flash={flashId === task.id}
                    prState={prStates[task.id] ?? "idle"}
                    labels={labels}
                    actions={{
                      onToggle: item => setOpenId(current => (current === item.id ? null : item.id)),
                      onCancel: handleCancel,
                      onRetry: handleRetry,
                      onArchive: handleArchive,
                      onCreatePullRequest: item => void handlePullRequest(item),
                    }}
                  />
              ))}
            </AnimatePresence>
            {shown.length === 0 && (
              <li className="px-3.5 py-10 text-center text-[13px] leading-5 text-muted">
                {labels.empty}
              </li>
            )}
          </ul>
        </LayoutGroup>
        <p aria-live="polite" className="sr-only">
          {announcement}
          {!controlled && announcement === "" ? labels.simulatedNote : ""}
        </p>
      </div>
    </div>
  );
}

export default AgentTasks;
