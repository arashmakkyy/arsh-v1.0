import { motion, useReducedMotion } from "motion/react";
import { motionTokens, pickTransition } from "./motion";
import { Check, ChevronDown, ChevronLeft, ChevronRight, CircleDashed, Minus, Plus, Trash2 } from "lucide-react";
import { Avatar } from "./avatar";
import { Overview } from "./overview";
import { PEOPLE, personById } from "./data";
import { diffDays, fmtDay, taskStatus, workdays } from "./dates";
import { StatusBadge } from "./views";
import { AppleLogo, FigmaLogo, GitHubLogo, GoogleLogo, StripeLogo } from "./brand-icons";
import type { GanttGroup, GanttLabels, GanttTask, GanttTeam, GanttUpdate } from "./types";

const LINK_LOGO = { github: GitHubLogo, figma: FigmaLogo, stripe: StripeLogo, apple: AppleLogo, google: GoogleLogo };

interface PanelProps { labels: GanttLabels; title: string; tasks: GanttTask[]; groups: GanttGroup[];
  teams: GanttTeam[]; today: string; selected: GanttTask | null; updates: GanttUpdate[];
  onSelect: (t: GanttTask | null) => void; onEdit: (t: GanttTask) => void; onDelete: (id: string) => void;
}
export function Panel(p: PanelProps) {
  const reduce = useReducedMotion();
  return (
    <motion.aside aria-label={p.selected ? "Task details" : "Project overview"}
      initial={reduce ? { opacity: 0 } : { opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }}
      transition={pickTransition(reduce, motionTokens.spring.gentle)}
      className="flex w-[336px] shrink-0 flex-col overflow-y-auto rounded-xl border border-border bg-surface [scrollbar-width:none] [&::-webkit-scrollbar]:hidden max-[1079px]:absolute max-[1079px]:inset-y-2 max-[1079px]:end-2 max-[1079px]:z-50 max-[1079px]:shadow-[var(--shadow-floating)] max-[599px]:w-[calc(100vw-16px)]">
      {p.selected ? <TaskDetails {...p} task={p.selected} /> : <Overview {...p} />}
    </motion.aside>
  );
}

function TaskDetails(p: PanelProps & { task: GanttTask }) {
  const t = p.task;
  const status = taskStatus(t, p.tasks, p.today);
  const index = p.tasks.findIndex((x) => x.id === t.id);
  const team = p.teams.find((x) => x.id === t.team);
  const TeamIcon = team?.icon;
  const deps = (t.dependsOn ?? []).map((id) => p.tasks.find((x) => x.id === id)).filter(Boolean) as GanttTask[];
  const blocks = p.tasks.filter((x) => x.dependsOn?.includes(t.id));
  const activity = p.updates.filter((u) => u.task === t.id);
  const field = "grid grid-cols-[76px_1fr] items-center gap-2 py-[7px] text-[13px]";
  const label = "font-normal text-[color:var(--text-secondary)]";
  const stepBtn = "grid size-6 place-items-center rounded-md text-[color:var(--text-secondary)] hover:bg-surface-muted";
  return (
    <div className="flex min-h-full flex-col p-5">
      <div className="flex items-center gap-1 text-[13px]">
        <button type="button" onClick={() => p.onSelect(null)} className="flex items-center gap-1 rounded-md px-1 py-0.5 hover:bg-surface-muted">
          <ChevronLeft size={14} strokeWidth={1.5} className="rtl:-scale-x-100" />{p.labels.overview}
        </button>
        <span className="ms-auto text-xs tabular-nums text-[color:var(--text-muted)]">{index + 1} of {p.tasks.length}</span>
        <button type="button" aria-label="Previous task" disabled={index === 0}
          onClick={() => p.onSelect(p.tasks[index - 1] ?? null)} className="grid size-6 place-items-center rounded-md hover:bg-surface-muted disabled:opacity-40">
          <ChevronLeft size={14} strokeWidth={1.5} className="rtl:-scale-x-100" />
        </button>
        <button type="button" aria-label="Next task" disabled={index === p.tasks.length - 1}
          onClick={() => p.onSelect(p.tasks[index + 1] ?? null)} className="grid size-6 place-items-center rounded-md hover:bg-surface-muted disabled:opacity-40">
          <ChevronRight size={14} strokeWidth={1.5} className="rtl:-scale-x-100" />
        </button>
      </div>
      <div className="mt-3"><StatusBadge status={status} /></div>
      <h2 className="mt-2 text-[17px] font-medium leading-6">{t.name}</h2>
      <div className="mt-3">
        <div className={field}><span className={label}>Owner</span>
          <span className="relative inline-block justify-self-start">
            <select aria-label="Owner" value={t.assignee ?? ""} onChange={(e) => p.onEdit({ ...t, assignee: e.target.value })}
              className="w-[148px] max-w-full appearance-none rounded-lg bg-transparent py-0.5 ps-7 pe-6 outline-none hover:bg-surface-muted focus:ring-2 focus:ring-accent">
              {PEOPLE.map((person) => <option key={person.id} value={person.id}>{person.name}</option>)}
            </select>
            <span className="pointer-events-none absolute start-1 top-1/2 -translate-y-1/2"><Avatar person={t.assignee} size={18} /></span>
            <ChevronDown size={13} strokeWidth={1.5} className="pointer-events-none absolute end-1 top-1/2 -translate-y-1/2 text-[color:var(--text-muted)]" />
          </span>
        </div>
        <div className={field}><span className={label}>Team</span>
          <span className="relative inline-block justify-self-start">
            <select aria-label="Team" value={t.team ?? ""} onChange={(e) => p.onEdit({ ...t, team: e.target.value })}
              className="w-auto max-w-full appearance-none rounded-lg bg-transparent py-0.5 ps-7 pe-6 outline-none hover:bg-surface-muted focus:ring-2 focus:ring-accent">
              {p.teams.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
            </select>
            {TeamIcon && <TeamIcon size={15} strokeWidth={1.5} className="pointer-events-none absolute start-1.5 top-1/2 -translate-y-1/2 text-[color:var(--text-secondary)]" />}
            <ChevronDown size={13} strokeWidth={1.5} className="pointer-events-none absolute end-1 top-1/2 -translate-y-1/2 text-[color:var(--text-muted)]" />
          </span>
        </div>
        <div className={field}><span className={label}>Phase</span>
          <span className="relative inline-block justify-self-start">
            <select aria-label="Phase" value={t.group} onChange={(e) => p.onEdit({ ...t, group: e.target.value })}
              className="w-auto max-w-full appearance-none rounded-lg bg-transparent py-0.5 ps-1 pe-6 outline-none hover:bg-surface-muted focus:ring-2 focus:ring-accent">
              {p.groups.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
            </select>
            <ChevronDown size={13} strokeWidth={1.5} className="pointer-events-none absolute end-1 top-1/2 -translate-y-1/2 text-[color:var(--text-muted)]" />
          </span>
        </div>
        {(["start", "end"] as const).map((k) => (
          <div key={k} className={field}>
            <span className={label}>{k === "start" ? "Start" : "Due"}</span>
            <span className="flex items-center">
              <span className="tabular-nums">{fmtDay(t[k])}</span>
              <span className="ms-auto flex">
                <button type="button" aria-label={`Move ${k} one day earlier`} className={stepBtn}
                  onClick={() => p.onEdit({ ...t, [k]: shift(t[k], -1) })}><Minus size={13} strokeWidth={1.5} /></button>
                <button type="button" aria-label={`Move ${k} one day later`} className={stepBtn}
                  onClick={() => p.onEdit({ ...t, [k]: shift(t[k], 1) })}><Plus size={13} strokeWidth={1.5} /></button>
              </span>
            </span>
          </div>
        ))}
        <div className={field}><span className={label}>Length</span>
          <span className="tabular-nums">{diffDays(t.start, t.end) + 1} days{" "}
            <span className="text-[color:var(--text-muted)]">{workdays(t.start, t.end)} workdays</span></span>
        </div>
        {!t.milestone && (
          <div className={field}><span className={label}>Progress</span>
            <span className="flex items-center gap-3">
              <input type="range" min={0} max={100} step={5} value={Math.round((t.progress ?? 0) * 100)}
                aria-label="Progress"
                className="h-1 min-w-0 flex-1 appearance-none rounded-full outline-none [&::-moz-range-thumb]:size-4 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border [&::-moz-range-thumb]:border-border [&::-moz-range-thumb]:bg-[oklch(100%_0_0)] [&::-moz-range-thumb]:shadow-[var(--shadow-resting)] [&::-webkit-slider-thumb]:size-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border [&::-webkit-slider-thumb]:border-border [&::-webkit-slider-thumb]:bg-[oklch(100%_0_0)] [&::-webkit-slider-thumb]:shadow-[var(--shadow-resting)]"
                style={{ background: `linear-gradient(to right, var(--accent) ${(t.progress ?? 0) * 100}%, color-mix(in oklab, var(--foreground) 12%, transparent) ${(t.progress ?? 0) * 100}%)` }}
                onChange={(e) => p.onEdit({ ...t, progress: Number(e.target.value) / 100 })} />
              <span className="w-9 text-end tabular-nums">{Math.round((t.progress ?? 0) * 100)}%</span>
            </span>
          </div>
        )}
      </div>
      {deps.length > 0 && <Section title="Depends on" count={deps.length}>
        {deps.map((d) => <RelRow key={d.id} task={d} meta={`ends ${fmtDay(d.end)}`} onSelect={p.onSelect} done={(d.progress ?? 0) >= 1 || d.milestone} />)}
      </Section>}
      {blocks.length > 0 && <Section title="Blocks" count={blocks.length}>
        {blocks.map((d) => <RelRow key={d.id} task={d} meta={fmtDay(d.start)} onSelect={p.onSelect} />)}
      </Section>}
      {(t.links?.length ?? 0) > 0 && <Section title="Links" count={t.links!.length}>
        {t.links!.map((l) => {
          const Logo = LINK_LOGO[l.kind];
          return (
            <button key={l.url} type="button" onClick={() => void navigator.clipboard?.writeText(l.url)}
              className="flex w-full items-start gap-2.5 rounded-[10px] px-1 py-1.5 text-start hover:bg-surface-muted">
              <span className={l.kind === "google" ? "mt-0.5 [&_path]:fill-[#4285F4]" : "mt-0.5"}><Logo size={16} /></span>
              <span className="min-w-0">
                <span className="block truncate text-[13px]">{l.label}</span>
                {l.detail && <span className="block text-xs text-[color:var(--text-muted)]">{l.detail}</span>}
              </span>
            </button>
          );
        })}
      </Section>}
      {activity.length > 0 && <Section title="Activity" count={activity.length}>
        {activity.map((u) => (
          <div key={u.id} className="flex gap-2.5 px-1 py-1.5 text-[13px]">
            <Avatar person={u.person} size={20} />
            <p className="min-w-0">
              <span className="font-medium">{personById(u.person).name.split(" ")[0]}</span>{" "}
              <span className="text-[color:var(--text-secondary)]">{u.text}</span>{" "}
              <span className="text-[color:var(--text-muted)]">{u.at}</span>
            </p>
          </div>
        ))}
      </Section>}
      <div className="mt-auto flex items-center pt-6">
        <button type="button" onClick={() => p.onDelete(t.id)}
          className="flex items-center gap-1.5 rounded-lg px-1 py-1 text-[13px] text-[color:var(--danger)] hover:bg-[color-mix(in_oklab,var(--danger)_8%,transparent)]">
          <Trash2 size={14} strokeWidth={1.5} />Delete task
        </button>
        <span className="ms-auto text-xs text-[color:var(--text-muted)]">{p.labels.todayIs} {fmtDay(p.today)}</span>
      </div>
    </div>
  );
}
const shift = (iso: string, n: number) => {
  const d = new Date(iso + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};
function Section({ title, count, children }: { title: string; count: number; children: React.ReactNode }) {
  return (
    <div className="mt-5">
      <h3 className="text-[13px] font-normal text-[color:var(--text-secondary)]">{title} <span className="font-normal text-[color:var(--text-muted)]">{count}</span></h3>
      <div className="mt-1.5 flex flex-col">{children}</div>
    </div>
  );
}
function RelRow({ task, meta, done, onSelect }: { task: GanttTask; meta: string; done?: boolean; onSelect: (t: GanttTask) => void }) {
  return (
    <button type="button" onClick={() => onSelect(task)}
      className="flex w-full items-center gap-2.5 rounded-[10px] px-1 py-1.5 text-start text-[13px] hover:bg-surface-muted">
      {task.milestone
        ? <CircleDashed size={14} strokeWidth={1.5} className="shrink-0 text-[color:var(--text-muted)]" />
        : done
          ? <Check size={14} strokeWidth={1.5} className="shrink-0 text-[color:var(--text-secondary)]" />
          : <CircleDashed size={14} strokeWidth={1.5} className="shrink-0 text-[color:var(--text-muted)]" />}
      <span className="min-w-0 flex-1 truncate">{task.name}</span>
      <span className="text-xs tabular-nums text-[color:var(--text-muted)]">{meta}</span>
    </button>
  );
}
