import { useState } from "react";
import { ArrowDown, ArrowUp, Check, CircleDashed, Clock3, CircleDot } from "lucide-react";
import { Avatar, ConflictDisc } from "./avatar";
import { personById } from "./data";
import { STATUS_LABEL, fmtDay, taskStatus } from "./dates";
import { AppleLogo, FigmaLogo, GitHubLogo, GoogleLogo, StripeLogo } from "./brand-icons";
import type { Lane } from "./chart";
import type { GanttStatus, GanttTask, GanttTeam, GanttUpdate } from "./types";

export function StatusBadge({ status }: { status: GanttStatus }) {
  const map: Record<GanttStatus, { icon: React.ReactNode; cls: string }> = {
    done: { icon: <Check size={12} strokeWidth={1.5} />, cls: "bg-[color-mix(in_oklab,var(--foreground)_7%,transparent)] text-[color:var(--text-secondary)]" },
    reached: { icon: <Check size={12} strokeWidth={1.5} />, cls: "bg-[color-mix(in_oklab,var(--foreground)_7%,transparent)] text-[color:var(--text-secondary)]" },
    "on-track": { icon: <CircleDot size={12} strokeWidth={1.5} />, cls: "bg-[color-mix(in_oklab,var(--success)_18%,transparent)] text-[color:var(--success)]" },
    behind: { icon: <Clock3 size={12} strokeWidth={1.5} />, cls: "bg-[color-mix(in_oklab,var(--warning)_22%,transparent)] text-[color:var(--warning)]" },
    conflict: { icon: <ConflictDisc size={12} />, cls: "bg-[color-mix(in_oklab,var(--danger)_16%,transparent)] text-[color:var(--danger)]" },
    "not-started": { icon: <CircleDashed size={12} strokeWidth={1.5} />, cls: "bg-[color-mix(in_oklab,var(--foreground)_7%,transparent)] text-[color:var(--text-secondary)]" },
  };
  const m = map[status];
  return (
    <span className={`inline-flex h-[22px] items-center gap-1 whitespace-nowrap rounded-full px-[7px] text-xs font-medium ${m.cls}`}>
      {m.icon}{STATUS_LABEL[status]}
    </span>
  );
}

const LINK_LOGO = { github: GitHubLogo, figma: FigmaLogo, stripe: StripeLogo, apple: AppleLogo, google: GoogleLogo };

interface ListProps {
  lanes: Lane[]; allTasks: GanttTask[]; teams: GanttTeam[]; today: string;
  selectedId: string | null; onSelect: (t: GanttTask) => void;
}
export function ListView(p: ListProps) {
  const [sort, setSort] = useState<{ key: "start" | "end" | "progress"; dir: 1 | -1 }>({ key: "start", dir: 1 });
  const sortTasks = (tasks: GanttTask[]) => [...tasks].sort((a, b) => {
    const av = sort.key === "progress" ? (a.progress ?? 0) : a[sort.key];
    const bv = sort.key === "progress" ? (b.progress ?? 0) : b[sort.key];
    return (av < bv ? -1 : av > bv ? 1 : 0) * sort.dir;
  });
  const head = (label: string, key?: "start" | "end" | "progress", cls = "") => (
    <th aria-sort={key && sort.key === key ? (sort.dir === 1 ? "ascending" : "descending") : undefined}
      className={`h-9 px-[11px] text-start align-middle text-xs font-normal text-[color:var(--text-muted)] ${cls}`}>
      {key ? (
        <button type="button" className="inline-flex items-center gap-1 hover:text-foreground"
          onClick={() => setSort((s) => ({ key, dir: s.key === key ? (s.dir === 1 ? -1 : 1) : 1 }))}>
          {label}{sort.key === key && (sort.dir === 1 ? <ArrowUp size={12} strokeWidth={1.5} /> : <ArrowDown size={12} strokeWidth={1.5} />)}
        </button>
      ) : label}
    </th>
  );
  return (
    <div className="min-h-0 flex-1 overflow-auto px-4 [mask-image:linear-gradient(to_bottom,black_calc(100%-3.5rem),transparent)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden min-[600px]:px-0">
      <table className="w-full table-fixed border-collapse text-[13px]">
        <thead className="sticky top-0 z-10 bg-surface">
          <tr className="border-b border-[color:var(--border-subtle)]">
            {head("Task", undefined, "ps-[19px]")}{head("Start", "start", "w-[84px] max-[759px]:hidden")}{head("Due", "end", "w-[102px]")}
            {head("Progress", "progress", "w-[169px] max-[599px]:hidden")}{head("Owner", undefined, "w-[185px] max-[899px]:hidden")}{head("Status", undefined, "w-[146px]")}
          </tr>
        </thead>
        {p.lanes.map((lane) => (
          <tbody key={lane.id}>
            <tr className="bg-[color-mix(in_oklab,var(--foreground)_2.5%,transparent)]">
              <td colSpan={6} className="h-[38px] ps-[19px] pe-[11px] font-medium">
                {lane.name}<span className="ms-2 text-xs font-normal text-[color:var(--text-muted)]">{lane.tasks.length}</span>
              </td>
            </tr>
            {sortTasks(lane.tasks).map((t) => {
              const team = p.teams.find((x) => x.id === t.team);
              const TeamIcon = team?.icon;
              const Logo = t.links?.[0] ? LINK_LOGO[t.links[0].kind] : null;
              const status = taskStatus(t, p.allTasks, p.today);
              return (
                <tr key={t.id} onClick={() => p.onSelect(t)} tabIndex={0}
                  onKeyDown={(e) => { if (e.key === "Enter") p.onSelect(t); }}
                  aria-selected={p.selectedId === t.id}
                  className={`cursor-pointer border-b border-[color:var(--border-subtle)] hover:bg-surface-muted ${p.selectedId === t.id ? "bg-[color-mix(in_oklab,var(--accent)_8%,transparent)]" : ""}`}>
                  <td className="h-10 ps-[19px] pe-[11px]">
                    <span className="flex items-center gap-[11px]">
                      {t.milestone
                        ? <span aria-hidden className="mx-[2px] block size-[11px] shrink-0 rotate-45 rounded-[2.5px] bg-accent" />
                        : TeamIcon && <TeamIcon size={15} strokeWidth={1.5} className="shrink-0 text-[color:var(--text-secondary)]" />}
                      <span className="truncate">{t.name}</span>
                      {Logo && (t.links?.[0]?.kind === "google" ? <span className="[&_path]:fill-[#4285F4]"><Logo size={14} /></span> : <Logo size={14} />)}
                    </span>
                  </td>
                  <td className="h-10 px-[11px] tabular-nums text-[color:var(--text-secondary)] max-[759px]:hidden">{fmtDay(t.start)}</td>
                  <td className="h-10 px-[11px] tabular-nums text-[color:var(--text-secondary)]">{t.milestone ? "Milestone" : fmtDay(t.end)}</td>
                  <td className="h-10 px-[11px] max-[599px]:hidden">
                    {!t.milestone && (
                      <span className="flex items-center gap-2.5">
                        <span className="h-[3px] w-20 overflow-hidden rounded-full bg-[color-mix(in_oklab,var(--foreground)_10%,transparent)]">
                          <span className="block h-full rounded-full" style={{ width: `${(t.progress ?? 0) * 100}%`, background: `var(--tone-${team?.tone ?? "sky"})` }} />
                        </span>
                        <span className="tabular-nums">{Math.round((t.progress ?? 0) * 100)}%</span>
                      </span>
                    )}
                  </td>
                  <td className="h-10 px-[11px] max-[899px]:hidden">
                    <span className="flex items-center gap-2"><Avatar person={t.assignee} size={20} />{personById(t.assignee).name}</span>
                  </td>
                  <td className="h-10 px-[11px]"><StatusBadge status={status} /></td>
                </tr>
              );
            })}
          </tbody>
        ))}
      </table>
    </div>
  );
}

interface UpdatesProps {
  updates: GanttUpdate[]; allTasks: GanttTask[]; today: string; onSelect: (t: GanttTask) => void;
}
export function UpdatesView(p: UpdatesProps) {
  return (
    <div className="min-h-0 flex-1 overflow-y-auto px-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden min-[600px]:ps-[25px] min-[600px]:pe-8">
      <ul className="max-w-[760px] p-2">
        {p.updates.map((u, i) => {
          const task = p.allTasks.find((t) => t.id === u.task);
          const status = task ? taskStatus(task, p.allTasks, p.today) : "not-started";
          return (
            <li key={u.id} tabIndex={task ? 0 : undefined} role={task ? "button" : undefined}
              aria-label={task ? `${personById(u.person).name} ${u.text}` : undefined}
              onClick={() => task && p.onSelect(task)}
              onKeyDown={(e) => { if (task && e.key === "Enter") p.onSelect(task); }}
              className="relative flex cursor-pointer gap-3 rounded-2xl py-4 ps-4 pe-8 hover:bg-surface-muted">
              <Avatar person={u.person} size={28} />
              <div className="min-w-0 flex-1">
                <p className="text-[13px] leading-4">
                  <span className="font-medium">{personById(u.person).name}</span>{" "}
                  <span className="text-[color:var(--text-secondary)]">{u.text}</span>
                </p>
                {task && (
                  <span className="mt-[7px] flex items-center gap-1.5 text-xs leading-[17.4px] text-[color:var(--text-muted)]">
                    <span className={status === "on-track" ? "text-[color:var(--success)]" : ""}>
                      {status === "conflict" ? <ConflictDisc size={12} />
                        : status === "done" || status === "reached" ? <Check size={12} strokeWidth={1.5} />
                        : status === "on-track" ? <CircleDot size={12} strokeWidth={1.5} />
                        : <CircleDashed size={12} strokeWidth={1.5} />}
                    </span>
                    {task.name}
                  </span>
                )}
              </div>
              <span className="flex shrink-0 items-start gap-[11px] pt-px text-xs text-[color:var(--text-muted)]">
                {u.at}
                {i < 3 && <span aria-hidden className="absolute end-[14px] top-[22px] size-[7px] rounded-full bg-accent" />}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
