import { ArrowLeft, Check, ChevronDown, Copy } from "lucide-react";
import { useState } from "react"; import { FigmaLogo, GitHubLogo, StripeLogo } from "./brand-icons";
import { cn } from "./cn"; import { PEOPLE } from "./data";
import { PriorityBars, ProjectGlyph, StageRing } from "./glyphs";
import type { ProjectBoardLabels } from "./labels";
import type { BoardTask, Priority, Project, Stage } from "./types";
import { FOCUS, Orb, PickMenu, TEXT_BTN } from "./ui";
const LINK_ICON = { figma: FigmaLogo, github: GitHubLogo, stripe: StripeLogo };
const SECTION = "font-[family-name:var(--font-display)] text-[13px] font-medium leading-[14.3px] tracking-[-0.39px] text-foreground";
export function TeamPanel({ L, project }: { L: ProjectBoardLabels; project: Project }) {
  const max = Math.max(...project.team.map((m) => m.load), 1);
  const [copied, setCopied] = useState<string | null>(null);
  return (
    <div className="pb-7 pe-[17px] ps-7 pt-7">
      <div className="flex items-baseline justify-between">
        <h2 className={SECTION}>{L.team}</h2>
        <span className="text-[12.5px] leading-[17.5px] text-muted"><bdi dir="ltr">{project.team.length}</bdi></span>
      </div>
      <ul className="mt-3">
        {project.team.map((m) => {
          const person = PEOPLE[m.person]!;
          return (
            <li key={m.person} className="flex h-12 items-center gap-3">
              <Orb person={m.person} size={26} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[13px] leading-[18.2px] text-foreground">
                  {person.name}
                  {m.lead ? <span className="text-muted"> · {L.lead}</span> : null}
                </span>
                <span className="block truncate text-xs leading-[16.8px] text-muted">{person.role}</span>
              </span>
              <span className="h-1 w-[44px] shrink-0 overflow-hidden rounded-full bg-border" aria-hidden="true">
                <span className="block h-full rounded-full bg-secondary" style={{ width: `${(m.load / max) * 100}%` }} />
              </span>
              <span className="w-2 shrink-0 text-xs leading-[16.8px] text-secondary"><bdi dir="ltr">{m.load}</bdi></span>
            </li>
          );
        })}
      </ul>
      <h2 className={cn(SECTION, "mt-7")}>{L.links}</h2>
      <ul className="mt-2">
        {project.links.map((link) => {
          const Icon = LINK_ICON[link.kind];
          return (
            <li key={link.title} className="group flex h-12 items-center gap-3">
              <span className="grid w-4 shrink-0 place-items-center"><Icon size={16} /></span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[13px] leading-[18.2px] text-foreground"><bdi dir="auto">{link.title}</bdi></span>
                <span className="block truncate text-xs leading-[16.8px] text-muted">{link.sub}</span>
              </span>
              <button type="button" aria-label={`${L.copyLink}: ${link.title}`}
                onClick={() => {
                  void navigator.clipboard?.writeText(link.title).catch(() => undefined);
                  setCopied(link.title);
                  window.setTimeout(() => setCopied(null), 1600);
                }}
                className={cn("grid size-7 shrink-0 place-items-center rounded-lg text-muted hover:bg-surface-muted hover:text-foreground", FOCUS)}>
                {copied === link.title
                  ? <Check size={14} strokeWidth={1.8} aria-hidden="true" />
                  : <Copy size={14} strokeWidth={1.5} aria-hidden="true" />}
              </button>
            </li>
          );
        })}
      </ul>
      <span role="status" className="sr-only">{copied ? L.copied : ""}</span>
    </div>
  );
}
const STAGES: Stage[] = ["Planned", "In progress", "Review", "Done"];
const PRIORITIES: Priority[] = ["Low", "Medium", "High", "Urgent"];
const DUES = ["Nov 12", "Nov 13", "Nov 14", "Nov 16", "Nov 18", "Nov 20", "Nov 25", "Dec 2"];
export interface TaskPanelProps {
  L: ProjectBoardLabels; task: BoardTask; project: Project;
  onBack: () => void; onPatch: (t: BoardTask) => void; onToggle: (t: BoardTask) => void;
}
export function TaskPanel({ L, task, project, onBack, onPatch, onToggle }: TaskPanelProps) {
  const [subtask, setSubtask] = useState(""); const [comment, setComment] = useState("");
  const subtasks = task.subtasks ?? []; const comments = task.commentList ?? [];
  const milestone = project.milestones.find((m) => m.id === task.milestone);
  const field = (label: string, control: React.ReactNode) => (
    <div className="flex h-[34px] items-center">
      <span className="w-[93px] shrink-0 text-[12.5px] leading-[17.5px] text-secondary">{label}</span>
      {control}
    </div>
  );
  const valueBtn = cn("flex h-8 min-w-0 items-center gap-2 rounded-lg px-1.5 text-[13px] leading-[18.2px] text-foreground hover:bg-surface-muted", FOCUS);
  return (
    <div className="px-7 pb-7 pt-5">
      <div className="flex h-8 items-center gap-2">
        <button type="button" aria-label={L.back} onClick={onBack}
          className={cn("-ms-1.5 grid size-8 place-items-center rounded-xl text-secondary hover:bg-surface-muted hover:text-foreground", FOCUS)}>
          <ArrowLeft size={16} strokeWidth={1.5} className="rtl:-scale-x-100" aria-hidden="true" />
        </button>
        <ProjectGlyph icon={project.icon} tone={project.tone} size={15} />
        <span className="truncate text-[12.5px] leading-[17.5px] text-secondary">{project.name}</span>
        <span className="ms-auto text-[12.5px] leading-[17.5px] text-muted"><bdi dir="ltr">{task.code}</bdi></span>
      </div>
      <div className="mt-4 flex items-start gap-2.5">
        <button type="button" aria-pressed={task.stage === "Done"}
          aria-label={`${task.stage === "Done" ? L.reopen : L.complete} ${task.title}`}
          onClick={() => onToggle(task)}
          className={cn("mt-0.5 grid size-6 shrink-0 place-items-center rounded-lg", FOCUS)}>
          <StageRing stage={task.stage} size={17} />
        </button>
        <textarea value={task.title} aria-label="Title" rows={task.title.length > 28 ? 2 : 1}
          onChange={(e) => onPatch({ ...task, title: e.target.value })}
          className={cn("min-w-0 flex-1 bg-transparent text-[17px] font-medium leading-[23.8px] text-foreground outline-none transition-colors",
            task.title === L.untitledTask
              ? "resize-none overflow-hidden rounded-xl border border-border px-3 py-1 focus:border-border-strong"
              : "resize-none overflow-hidden rounded-lg border border-transparent px-1.5 py-0.5 hover:border-border focus:border-border-strong")} />
      </div>
      <div className="mt-5">
        {field(L.status, (
          <PickMenu label={L.status} value={task.stage} width={190}
            onPick={(v) => onPatch({ ...task, stage: v as Stage })}
            options={STAGES.map((s) => ({ value: s, label: s, icon: <StageRing stage={s} size={15} /> }))}
            trigger={<button type="button" className={valueBtn}>
              <StageRing stage={task.stage} size={15} />{task.stage}
              <ChevronDown size={14} strokeWidth={1.5} className="text-muted" aria-hidden="true" />
            </button>} />
        ))}
        {field(L.assignee, (
          <PickMenu label={L.assignee} value={task.assignee} width={220}
            onPick={(v) => onPatch({ ...task, assignee: v })}
            options={project.team.map((m) => ({
              value: m.person, label: PEOPLE[m.person]!.name,
              icon: <Orb person={m.person} size={20} />,
            }))}
            trigger={<button type="button" className={valueBtn}>
              <Orb person={task.assignee} size={20} />{PEOPLE[task.assignee]?.name}
              <ChevronDown size={14} strokeWidth={1.5} className="text-muted" aria-hidden="true" />
            </button>} />
        ))}
        {field(L.priority, (
          <PickMenu label={L.priority} value={task.priority} width={170}
            onPick={(v) => onPatch({ ...task, priority: v as Priority })}
            options={PRIORITIES.map((p) => ({ value: p, label: p, icon: <PriorityBars priority={p} /> }))}
            trigger={<button type="button" className={cn(valueBtn, "text-secondary")}>
              <PriorityBars priority={task.priority} />
              <span className="text-foreground">{task.priority}</span>
              <ChevronDown size={14} strokeWidth={1.5} className="text-muted" aria-hidden="true" />
            </button>} />
        ))}
        {field(L.due, (
          <PickMenu label={L.due} value={task.due} width={150}
            onPick={(v) => onPatch({ ...task, due: v })}
            options={[...new Set([task.due, ...DUES])].map((d) => ({ value: d, label: d }))}
            trigger={<button type="button" className={valueBtn}>
              <bdi dir="ltr">{task.due}</bdi>
              <ChevronDown size={14} strokeWidth={1.5} className="text-muted" aria-hidden="true" />
            </button>} />
        ))}
        {field(L.milestone, (
          <PickMenu label={L.milestone} value={task.milestone} width={240}
            onPick={(v) => onPatch({ ...task, milestone: v })}
            options={project.milestones.map((m) => ({ value: m.id, label: m.name }))}
            trigger={<button type="button" className={valueBtn}>
              <span className="truncate">{milestone?.name}</span>
              <ChevronDown size={14} strokeWidth={1.5} className="shrink-0 text-muted" aria-hidden="true" />
            </button>} />
        ))}
      </div>
      <textarea value={task.description ?? ""} rows={3} aria-label="Description"
        placeholder="Add a description"
        onChange={(e) => onPatch({ ...task, description: e.target.value })}
        className="mt-4 w-full resize-none rounded-xl border border-border bg-transparent px-3.5 py-2.5 text-[13px] leading-[19.5px] text-foreground outline-none placeholder:text-muted focus:border-border-strong" />
      <div className="mt-8 flex items-baseline justify-between">
        <h3 className={SECTION}>{L.subtasks}</h3>
        {subtasks.length > 0 ? (
          <span className="text-[12.5px] leading-[17.5px] text-secondary">
            <bdi dir="ltr">{subtasks.filter((s) => s.done).length} {L.ofDone} {subtasks.length}</bdi>
          </span>
        ) : null}
      </div>
      <ul className="mt-2">
        {subtasks.map((s) => (
          <li key={s.id}>
            <label className="flex h-10 cursor-pointer items-center gap-3">
              <span className="relative grid size-[18px] shrink-0 place-items-center">
                <input type="checkbox" checked={s.done}
                onChange={() => onPatch({ ...task, subtasks: subtasks.map((x) => x.id === s.id ? { ...x, done: !x.done } : x) })}
                className="peer size-[18px] cursor-pointer appearance-none rounded-[5px] border border-border-strong bg-surface transition-colors checked:border-foreground checked:bg-foreground focus-visible:ring-2 focus-visible:ring-focus/60" />
                <Check size={12} strokeWidth={2.6} aria-hidden="true"
                  className={cn("pointer-events-none absolute text-background", s.done ? "opacity-100" : "opacity-0")} />
              </span>
              <span className={cn("text-[13px] font-medium leading-[18.2px]",
                s.done ? "text-muted line-through [text-decoration-thickness:1px]" : "text-foreground")}>{s.title}</span>
            </label>
          </li>
        ))}
      </ul>
      <input value={subtask} onChange={(e) => setSubtask(e.target.value)}
        placeholder={L.addSubtask} aria-label={L.addSubtask}
        onKeyDown={(e) => {
          if (e.key === "Enter" && subtask.trim()) {
            onPatch({ ...task, subtasks: [...subtasks, { id: `s${Date.now()}`, title: subtask.trim(), done: false }] });
            setSubtask("");
          }
        }}
        className="mt-1 h-10 w-full rounded-xl border border-border bg-surface px-3.5 text-[13px] leading-[18.2px] text-foreground outline-none placeholder:text-muted focus:border-border-strong" />
      <div className="mt-8 flex items-baseline justify-between">
        <h3 className={SECTION}>{L.comments}</h3>
        {comments.length > 0 ? <span className="text-[12.5px] leading-[17.5px] text-secondary"><bdi dir="ltr">{comments.length}</bdi></span> : null}
      </div>
      <ul className="mt-3 flex flex-col gap-5">
        {comments.map((c) => (
          <li key={c.id} className="-me-4 flex items-start gap-2.5">
            <Orb person={c.author} size={22} className="mt-px" />
            <div className="min-w-0 flex-1">
              <p className="flex items-baseline gap-2">
                <span className="text-[12.5px] font-medium leading-[17.5px] text-foreground">{PEOPLE[c.author]?.name}</span>
                <span className="text-xs leading-[16.8px] text-muted"><bdi dir="ltr">{c.when}</bdi></span>
              </p>
              <p className="mt-0.5 text-[13px] leading-[19.5px] tracking-[-0.13px] text-secondary">{c.body}</p>
            </div>
          </li>
        ))}
      </ul>
      <div className="mt-6">
        <textarea value={comment} onChange={(e) => setComment(e.target.value)} rows={2}
          placeholder={L.leaveComment} aria-label={L.leaveComment}
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.metaKey || e.ctrlKey) && comment.trim()) {
              onPatch({ ...task, comments: task.comments + 1,
                commentList: [...comments, { id: `c${Date.now()}`, author: "emma", when: "Now", body: comment.trim() }] });
              setComment("");
            }
          }}
          className="h-[76px] w-full resize-none rounded-xl border border-border bg-surface px-3.5 py-3 text-[13px] leading-[19.5px] text-foreground outline-none placeholder:text-muted focus:border-border-strong" />
        <div className="mt-2.5 flex items-center justify-between">
          <span className="flex items-center gap-1.5 text-xs text-muted">
            <kbd className="rounded border border-border-subtle bg-surface-muted px-1 py-px font-sans text-[10px]">⌘↵</kbd>
            {L.toSend}
          </span>
          <button type="button" disabled={!comment.trim()}
            onClick={() => {
              onPatch({ ...task, comments: task.comments + 1,
                commentList: [...comments, { id: `c${Date.now()}`, author: "emma", when: "Now", body: comment.trim() }] });
              setComment("");
            }}
            className={cn(TEXT_BTN, "bg-foreground text-background hover:opacity-90 disabled:opacity-40")}>
            {L.comment}
          </button>
        </div>
      </div>
    </div>
  );
}