import { Clock3 } from "lucide-react";
import { Avatar, ConflictDisc } from "./avatar";
import { diffDays, fmtDay, taskStatus } from "./dates";
import type { GanttTask, GanttTeam } from "./types";

interface OverviewProps {
  title: string; tasks: GanttTask[]; teams: GanttTeam[]; today: string;
  onSelect: (t: GanttTask | null) => void;
}
export function Overview(p: OverviewProps) {
  const nonMs = p.tasks.filter((t) => !t.milestone);
  const done = nonMs.filter((t) => (t.progress ?? 0) >= 1).length;
  const pct = Math.round((nonMs.reduce((a, t) => a + (t.progress ?? 0), 0) / Math.max(1, nonMs.length)) * 100);
  const launch = p.tasks.filter((t) => t.milestone).sort((a, b) => b.start.localeCompare(a.start))[0];
  const risk = p.tasks.filter((t) => ["conflict", "behind"].includes(taskStatus(t, p.tasks, p.today)))
    .sort((a, b) => (taskStatus(a, p.tasks, p.today) === "conflict" ? 0 : 1) - (taskStatus(b, p.tasks, p.today) === "conflict" ? 0 : 1));
  const teamWork = p.teams.map((team) => ({ team, days: p.tasks.filter((t) => t.team === team.id && !t.milestone)
      .reduce((a, t) => a + (diffDays(t.start, t.end) + 1) * (1 - (t.progress ?? 0)), 0),
  }));
  const maxDays = Math.max(1, ...teamWork.map((x) => x.days));
  return (
    <div className="p-5">
      <h2 className="text-[15px] font-medium">{p.title}</h2>
      {launch && (
        <p className="mt-0.5 text-[13px] text-[color:var(--text-secondary)]">
          {launch.name} {fmtDay(launch.start)}, in {diffDays(p.today, launch.start)} days
        </p>
      )}
      <div className="mt-4 rounded-2xl border border-border p-4">
        <p className="text-[22px] font-medium leading-7 tabular-nums">{pct}% <span className="text-[13px] font-normal text-[color:var(--text-secondary)]">done</span></p>
        <div className="mt-2 h-1 overflow-hidden rounded-full bg-[color-mix(in_oklab,var(--foreground)_10%,transparent)]" role="progressbar" aria-valuenow={pct} aria-label={`${p.title} progress`}>
          <div className="h-full rounded-full bg-accent" style={{ width: `${pct}%` }} />
        </div>
        <div className="mt-4 grid grid-cols-3">
          {[[`${done}/${nonMs.length}`, "Done"], [String(risk.length), "At risk"],
            [launch ? String(diffDays(p.today, launch.start)) : "0", "Days left"]].map(([v, l]) => (
            <div key={l}>
              <p className="text-[15px] font-medium tabular-nums">{v}</p>
              <p className="text-xs text-[color:var(--text-muted)]">{l}</p>
            </div>
          ))}
        </div>
      </div>
      <h3 className="mt-6 text-[13px] font-medium">Needs attention <span className="font-normal text-[color:var(--text-muted)]">{risk.length}</span></h3>
      <ul className="mt-2 flex flex-col">
        {risk.map((t) => {
          const status = taskStatus(t, p.tasks, p.today);
          const dep = p.tasks.find((x) => x.id === t.dependsOn?.[0]);
          return (
            <li key={t.id}>
              <button type="button" onClick={() => p.onSelect(t)} className="flex w-full items-center gap-2.5 rounded-[10px] px-1 py-2 text-start hover:bg-surface-muted">
                {status === "conflict"
                  ? <ConflictDisc size={15} />
                  : <Clock3 size={15} strokeWidth={1.5} className="shrink-0 text-[color:var(--warning)]" />}
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13px]">{t.name}</span>
                  <span className={`block truncate text-xs ${status === "conflict" ? "text-[color:var(--danger)]" : "text-[color:var(--text-muted)]"}`}>
                    {status === "conflict" && dep
                      ? `Starts ${diffDays(t.start, dep.start)} days before ${dep.name}`
                      : `${Math.round(((diffDays(t.start, p.today) + 1) / (diffDays(t.start, t.end) + 1) - (t.progress ?? 0)) * 100)}% behind plan`}
                  </span>
                </span>
                <Avatar person={t.assignee} size={20} />
              </button>
            </li>
          );
        })}
      </ul>
      <h3 className="mt-6 text-[13px] font-medium">Work left by team</h3>
      <ul className="mt-2 flex flex-col gap-1">
        {teamWork.map(({ team, days: rawDays }) => {
          const days = Math.round(rawDays);
          const Icon = team.icon;
          return (
            <li key={team.id} className="flex items-center gap-2.5 py-1 text-[13px]">
              {Icon && <Icon size={15} strokeWidth={1.5} className="text-[color:var(--text-secondary)]" />}
              <span className="w-16">{team.name}</span>
              <span className="h-1 flex-1 overflow-hidden rounded-full bg-[color-mix(in_oklab,var(--foreground)_10%,transparent)]">
                <span className="block h-full rounded-full bg-accent" style={{ width: `${(days / maxDays) * 100}%` }} />
              </span>
              <span className="w-8 text-end tabular-nums text-[color:var(--text-secondary)]">{days}d</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

