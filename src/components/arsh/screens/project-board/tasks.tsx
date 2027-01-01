import { Check, ChevronDown, X } from "lucide-react";
import { useMemo, useState } from "react";
import { cn } from "./cn";
import { PEOPLE, USER } from "./data";
import type { ProjectBoardLabels } from "./labels";
import { GroupedTasks, isOverdue, type RowHandlers } from "./rows";
import type { BoardTask, Project } from "./types";
import { FOCUS, Orb, PickMenu, Segmented } from "./ui";

type Filter = "all" | "mine" | "week";

export function TasksView({ L, project, tasks, handlers, selectedId, initialMilestone }: {
  L: ProjectBoardLabels; project: Project; tasks: BoardTask[];
  handlers: RowHandlers; selectedId?: string; initialMilestone?: string;
}) {
  const [filter, setFilter] = useState<Filter>("all");
  const [milestone, setMilestone] = useState(initialMilestone ?? "all");
  const [assignees, setAssignees] = useState<string[]>([]);
  const shown = useMemo(() => tasks.filter((t) =>
    (milestone === "all" || t.milestone === milestone) &&
    (assignees.length === 0 || assignees.includes(t.assignee)) &&
    (filter === "all" || (filter === "mine" ? t.assignee === USER : isOverdue(t) || ["Nov 12", "Nov 13", "Nov 14", "Nov 16", "Nov 17", "Nov 18", "Nov 19"].includes(t.due)))),
  [tasks, milestone, assignees, filter]);
  const open = shown.filter((t) => t.stage !== "Done").length;
  const milestoneName = milestone === "all" ? L.allMilestones
    : project.milestones.find((m) => m.id === milestone)?.name ?? L.allMilestones;
  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        <Segmented label={L.tasks} value={filter} onChange={setFilter} options={[
          { value: "all", label: L.all }, { value: "mine", label: L.mine },
          { value: "week", label: L.thisWeek },
        ]} />
        <PickMenu label={L.milestone} value={milestone} width={230} onPick={setMilestone}
          options={[{ value: "all", label: L.allMilestones },
            ...project.milestones.map((m) => ({ value: m.id, label: m.name }))]}
          trigger={
            <button type="button" aria-label={L.milestone}
              className={cn("flex h-10 w-[200px] items-center gap-2 rounded-xl border border-border bg-surface px-3.5 text-start text-[13px] leading-[18.2px] text-foreground max-[679px]:w-auto", FOCUS)}>
              <span className="min-w-0 flex-1 truncate">{milestoneName}</span>
              <ChevronDown size={14} strokeWidth={1.5} className="shrink-0 text-muted" aria-hidden="true" />
            </button>
          } />
        <div className="hidden items-center gap-1.5 min-[680px]:flex" role="group" aria-label={L.assignee}>
          {project.team.map((m) => {
            const on = assignees.includes(m.person);
            return (
              <button key={m.person} type="button" aria-pressed={on} title={PEOPLE[m.person]?.name}
                aria-label={PEOPLE[m.person]?.name}
                onClick={() => setAssignees((s) => on ? s.filter((x) => x !== m.person) : [...s, m.person])}
                className={cn("relative rounded-full transition-opacity", FOCUS, assignees.length > 0 && !on && "opacity-40")}>
                <Orb person={m.person} size={22} />
                {on ? (
                  <span className="absolute -bottom-0.5 -end-0.5 grid size-3.5 place-items-center rounded-full bg-foreground text-background">
                    <Check size={9} strokeWidth={2.4} aria-hidden="true" />
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
        <span className="ms-auto flex items-center gap-4 text-[12.5px] leading-[17.5px] text-muted">
          <span><bdi dir="ltr">{open}</bdi> {L.open}</span>
          {milestone !== "all" ? (
            <button type="button" onClick={() => { setMilestone("all"); setFilter("all"); setAssignees([]); }}
              className={cn("inline-flex items-center gap-1 text-[13px] leading-[18.2px] text-secondary hover:text-foreground", FOCUS)}>
              <X size={14} strokeWidth={1.5} aria-hidden="true" />{L.clear}
            </button>
          ) : null}
        </span>
      </div>
      <div className="mt-7">
        <GroupedTasks tasks={shown} L={L} mode="tasks" handlers={handlers} selectedId={selectedId} showMilestone={milestone === "all"} />
      </div>
      <p className="mt-8 hidden text-xs leading-[16.8px] text-muted min-[680px]:block">{L.dragHint}</p>
    </div>
  );
}

export function MyTasksView({ L, tasks, handlers, selectedId }: {
  L: ProjectBoardLabels; tasks: BoardTask[]; handlers: RowHandlers; selectedId?: string;
}) {
  const [filter, setFilter] = useState<"all" | "week">("all");
  const shown = tasks.filter((t) => filter === "all" || isOverdue(t) ||
    ["Nov 12", "Nov 13", "Nov 14", "Nov 16", "Nov 17", "Nov 18", "Nov 19"].includes(t.due));
  const open = shown.filter((t) => t.stage !== "Done").length;
  return (
    <div>
      <div className="flex items-center gap-3">
        <Segmented label={L.myTasks} value={filter} onChange={setFilter} options={[
          { value: "all", label: L.all }, { value: "week", label: L.thisWeek },
        ]} />
        <span className="ms-auto text-[12.5px] leading-[17.5px] text-muted">
          <bdi dir="ltr">{open}</bdi> {L.open}
        </span>
      </div>
      <div className="mt-7">
        <GroupedTasks tasks={shown} L={L} mode="mytasks" handlers={handlers} selectedId={selectedId} />
      </div>
      <p className="mt-8 hidden text-xs leading-[16.8px] text-muted min-[680px]:block">{L.dragHint}</p>
    </div>
  );
}
