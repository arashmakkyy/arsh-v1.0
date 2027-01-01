import { ChevronDown, ChevronRight, GripVertical } from "lucide-react";
import { useState } from "react";
import { cn } from "./cn";
import { PEOPLE, PROJECTS } from "./data";
import { CommentGlyph, PriorityBars, ProjectGlyph, StageRing } from "./glyphs";
import type { ProjectBoardLabels } from "./labels";
import type { BoardTask, Stage } from "./types";
import { FOCUS, Orb } from "./ui";

const MONTHS: Record<string, number> = { Oct: 9, Nov: 10, Dec: 11, Jan: 12 };
export function isOverdue(task: BoardTask): boolean {
  if (task.stage === "Done") return false;
  const [m, d] = task.due.split(" ");
  const v = (MONTHS[m!] ?? 10) * 100 + Number(d);
  return v < 1012; // reference "today" is Nov 12
}

export interface RowHandlers {
  onOpen: (task: BoardTask) => void;
  onToggle: (task: BoardTask) => void;
  onReorder?: (task: BoardTask, dir: -1 | 1) => void;
  onDrop?: (dragId: string, target: BoardTask) => void;
}

export function TaskRow({ task, L, mode, handlers, selected, showMilestone = true }: {
  task: BoardTask; L: ProjectBoardLabels; mode: "overview" | "tasks" | "mytasks";
  handlers: RowHandlers; selected?: boolean; showMilestone?: boolean;
}) {
  const done = task.stage === "Done";
  const overdue = isOverdue(task);
  const project = PROJECTS.find((p) => p.id === task.project)!;
  const milestone = project.milestones.find((m) => m.id === task.milestone);
  const [dragOver, setDragOver] = useState(false);
  return (
    <div
      draggable={mode !== "overview"}
      onDragStart={(e) => e.dataTransfer.setData("text/plain", task.id)}
      onDragOver={(e) => { if (mode !== "overview") { e.preventDefault(); setDragOver(true); } }}
      onDragLeave={() => setDragOver(false)}
      onDrop={(e) => { e.preventDefault(); setDragOver(false); handlers.onDrop?.(e.dataTransfer.getData("text/plain"), task); }}
      className={cn("group relative flex h-9 items-center rounded-lg px-[10px] max-[679px]:h-[38px] transition-colors hover:bg-surface-muted/70",
        selected && "bg-surface-muted", dragOver && "bg-surface-muted")}>
      {mode !== "overview" ? (
        <GripVertical size={14} strokeWidth={1.5} aria-hidden="true"
          className="absolute -start-1 top-1/2 -translate-y-1/2 cursor-grab text-muted opacity-0 transition-opacity group-hover:opacity-100 max-[679px]:hidden" />
      ) : null}
      <button type="button" aria-pressed={done}
        aria-label={`${done ? L.reopen : L.complete} ${task.title}`}
        onClick={() => handlers.onToggle(task)}
        className={cn("grid h-8 w-[31px] shrink-0 place-items-center justify-items-start rounded-lg ps-[3px]", FOCUS)}>
        <StageRing stage={task.stage} size={15} />
      </button>
      {mode !== "overview" ? (
        <span className="hidden w-[76px] shrink-0 text-xs leading-[16.8px] text-muted min-[680px]:block">
          <bdi dir="ltr">{task.code}</bdi>
        </span>
      ) : null}
      <button type="button" onClick={() => handlers.onOpen(task)}
        onKeyDown={(e) => {
          if (e.altKey && (e.key === "ArrowUp" || e.key === "ArrowDown")) {
            e.preventDefault(); handlers.onReorder?.(task, e.key === "ArrowUp" ? -1 : 1);
          } else if (e.key.toLowerCase() === "x") { e.preventDefault(); handlers.onToggle(task); }
        }}
        className={cn("min-w-0 flex-1 truncate rounded-md text-start text-[13px] leading-[18.2px]", FOCUS,
          done ? "text-muted line-through" : "text-foreground")}>
        {task.title}
      </button>
      {mode === "tasks" && showMilestone && milestone ? (
        <span className="me-3 hidden shrink-0 text-xs leading-[16.8px] text-secondary min-[900px]:block">{milestone.name}</span>
      ) : null}
      {mode === "mytasks" ? (
        <span className="me-3 hidden shrink-0 items-center gap-1.5 text-xs leading-[16.8px] text-secondary min-[900px]:flex">
          <ProjectGlyph icon={project.icon} tone={project.tone} size={14} />
          {project.name}
        </span>
      ) : null}
      <span className="ms-3 hidden w-[30px] shrink-0 items-center gap-1 text-xs text-muted min-[680px]:flex" aria-hidden="true">
        {task.comments > 0 ? (
          <><CommentGlyph size={14} /><bdi dir="ltr">{task.comments}</bdi></>
        ) : null}
      </span>
      <span className="ms-3 hidden shrink-0 text-secondary min-[680px]:block" title={`${task.priority} priority`}>
        <PriorityBars priority={task.priority} />
        <span className="sr-only">{task.priority} priority</span>
      </span>
      <span className={cn("ms-3 w-[46px] shrink-0 text-end text-xs leading-[16.8px]",
        overdue ? "text-danger" : "text-muted")}>
        <bdi dir="ltr">{task.due}</bdi>
        {overdue ? <span className="sr-only"> {L.overdue}</span> : null}
      </span>
      <span className="ms-3 shrink-0" title={PEOPLE[task.assignee]?.name}>
        <Orb person={task.assignee} size={22} />
        <span className="sr-only">{PEOPLE[task.assignee]?.name}</span>
      </span>
    </div>
  );
}

const STAGES: Stage[] = ["In progress", "Review", "Planned", "Done"];

export function GroupedTasks({ tasks, L, mode, handlers, selectedId, showMilestone = true }: {
  tasks: BoardTask[]; L: ProjectBoardLabels; mode: "tasks" | "mytasks";
  handlers: RowHandlers; selectedId?: string; showMilestone?: boolean;
}) {
  const [doneOpen, setDoneOpen] = useState(false);
  return (
    <div className="-mx-[10px]">
      {STAGES.map((stage) => {
        const rows = tasks.filter((t) => t.stage === stage);
        if (rows.length === 0) return null;
        const isDone = stage === "Done";
        return (
          <section key={stage} aria-label={stage} className="mt-4 first:mt-0">
            <button type="button" disabled={!isDone} aria-expanded={isDone ? doneOpen : undefined}
              onClick={() => isDone && setDoneOpen((v) => !v)}
              className={cn("flex h-7 items-center gap-2.5 px-[10px] text-[12.5px] font-medium leading-[13.75px] text-secondary", FOCUS, "rounded-md", isDone && doneOpen && "rounded-full bg-surface-muted px-3")}>
              <StageRing stage={stage} size={15} />
              <span>{stage}</span>
              <span className="text-muted"><bdi dir="ltr">{rows.length}</bdi></span>
              {isDone ? (doneOpen
                ? <ChevronDown size={14} strokeWidth={1.5} className="text-muted" aria-hidden="true" />
                : <ChevronRight size={14} strokeWidth={1.5} className="text-muted rtl:-scale-x-100" aria-hidden="true" />) : null}
            </button>
            {(!isDone || doneOpen) ? (
              <div className="mt-1.5 flex flex-col gap-px">
                {rows.map((t) => (
                  <TaskRow key={t.id} task={t} L={L} mode={mode} handlers={handlers} selected={t.id === selectedId} showMilestone={showMilestone} />
                ))}
              </div>
            ) : null}
          </section>
        );
      })}
    </div>
  );
}
