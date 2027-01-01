"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Plus, RotateCcw, Undo2 } from "lucide-react";
import { Chart, type Lane } from "./chart";
import { GROUPS, PEOPLE, TASKS, TEAMS, UPDATES, } from "./data";
import { DAY, addDays, diffDays, fmtDay, parseDay, taskStatus } from "./dates";
import { DEFAULT_LABELS } from "./labels";
import { Panel } from "./panel";
import { Header, Sidebar, type GanttView } from "./shell";
import { Toolbar } from "./toolbar";
import { ListView, UpdatesView } from "./views";
import type {
  GanttChange, GanttGroup, GanttGrouping, GanttLabels, GanttTask, GanttTeam, GanttUpdate, GanttZoom,
} from "./types";

export interface GanttTimelineProps {
  title?: string; groups?: GanttGroup[]; teams?: GanttTeam[];
  tasks?: GanttTask[]; defaultTasks?: GanttTask[];
  onTasksChange?: (tasks: GanttTask[], change: GanttChange) => void;
  today?: string; zoom?: GanttZoom; defaultZoom?: GanttZoom;
  onZoomChange?: (zoom: GanttZoom) => void;
  collapsed?: string[]; defaultCollapsed?: string[];
  onCollapsedChange?: (ids: string[]) => void;
  defaultGrouping?: GanttGrouping; updates?: GanttUpdate[];
  workspace?: string; className?: string; labels?: Partial<GanttLabels>;
}
const DAY_W: Record<GanttZoom, number> = { day: 34, week: 15, month: 5 };

export function GanttTimeline(props: GanttTimelineProps) {
  const labels = { ...DEFAULT_LABELS, ...props.labels };
  const title = props.title ?? "Atlas 4.0";
  const groups = props.groups ?? GROUPS;
  const teams = props.teams ?? TEAMS;
  const today = props.today ?? `${2026}-11-12`;
  const initial = useRef(props.defaultTasks ?? TASKS);
  const [innerTasks, setInnerTasks] = useState<GanttTask[]>(initial.current);
  const tasks = props.tasks ?? innerTasks;
  const [view, setView] = useState<GanttView>("timeline");
  const [filter, setFilter] = useState("");
  const [owners, setOwners] = useState<string[]>([]);
  const [grouping, setGrouping] = useState<GanttGrouping>(props.defaultGrouping ?? "phase");
  const [innerZoom, setInnerZoom] = useState<GanttZoom>(props.defaultZoom ?? "week");
  const zoom = props.zoom ?? innerZoom;
  const [innerCollapsed, setInnerCollapsed] = useState<string[]>(
    props.defaultCollapsed ?? ["discovery", "design", "launch"]);
  const collapsed = props.collapsed ?? innerCollapsed;
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [panelOpen, setPanelOpen] = useState(false);
  const [savedView, setSavedView] = useState<string | null>(null);
  const [status, setStatus] = useState(labels.dragHint);
  const [copied, setCopied] = useState(false);
  const [scrollSignal, setScrollSignal] = useState(0);
  const [sidebarSheet, setSidebarSheet] = useState(false);
  const history = useRef<GanttTask[][]>([]);
  const rootRef = useRef<HTMLDivElement>(null);
  const [rootW, setRootW] = useState(1440);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setRootW(el.clientWidth));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const range = useMemo(() => {
    const starts = initial.current.map((t) => parseDay(t.start));
    const ends = initial.current.map((t) => parseDay(t.end));
    let start = Math.min(...starts, parseDay(today)) - 7 * DAY;
    const dow = new Date(start).getUTCDay();
    start -= ((dow + 6) % 7) * DAY;
    const end = Math.max(...ends) + 28 * DAY;
    return { start: new Date(start).toISOString().slice(0, 10), days: Math.round((end - start) / DAY) + 1 };
  }, [today]);

  const commit = (next: GanttTask[], change: GanttChange, message: string) => {
    history.current = [...history.current.slice(-29), tasks];
    if (!props.tasks) setInnerTasks(next);
    props.onTasksChange?.(next, change);
    setStatus(message);
  };
  const patchTask = (id: string, patch: Partial<GanttTask>, kind: GanttChange["kind"], message: string) => {
    const next = tasks.map((t) => (t.id === id ? { ...t, ...patch } : t));
    const t = next.find((x) => x.id === id)!;
    commit(next, { id, start: t.start, end: t.end, kind }, message);
  };

  const filtered = tasks.filter((t) => {
    if (filter && !t.name.toLowerCase().includes(filter.toLowerCase())) return false;
    if (owners.length && !owners.includes(t.assignee ?? "")) return false;
    if (savedView === "mine" && t.assignee !== "emma-collins") return false;
    if (savedView === "risk" && !["conflict", "behind"].includes(taskStatus(t, tasks, today))) return false;
    if (savedView === "next" && (parseDay(t.end) < parseDay(today) || parseDay(t.start) > parseDay(addDays(today, 14)))) return false;
    return true;
  });

  const lanes: Lane[] = useMemo(() => {
    if (grouping === "phase")
      return groups.map((g) => ({ id: g.id, name: g.name, tasks: filtered.filter((t) => t.group === g.id) })).filter((l) => l.tasks.length);
    if (grouping === "team")
      return teams.map((t) => ({ id: `team:${t.id}`, name: t.name, tasks: filtered.filter((x) => x.team === t.id) })).filter((l) => l.tasks.length);
    return PEOPLE.map((person) => ({
      id: `owner:${person.id}`, name: person.name,
      tasks: filtered.filter((x) => x.assignee === person.id),
    })).filter((l) => l.tasks.length);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [grouping, tasks, filter, owners, savedView]);

  const selected = tasks.find((t) => t.id === selectedId) ?? null;
  const milestones = tasks.filter((t) => t.milestone).sort((a, b) => a.start.localeCompare(b.start));
  const nonMs = tasks.filter((t) => !t.milestone);
  const pctDone = Math.round((nonMs.reduce((a, t) => a + (t.progress ?? 0), 0) / Math.max(1, nonMs.length)) * 100);
  const meta = view === "updates"
    ? `${(props.updates ?? UPDATES).length} ${labels.updatesWord}`
    : `${tasks.length} ${labels.tasksWord} · ${pctDone}% ${labels.doneWord}`;
  const counts = {
    updates: 3,
    mine: tasks.filter((t) => t.assignee === "emma-collins" && (t.progress ?? 0) < 1).length,
    risk: tasks.filter((t) => ["conflict", "behind"].includes(taskStatus(t, tasks, today))).length,
    next: tasks.filter((t) => parseDay(t.end) >= parseDay(today) && parseDay(t.start) <= parseDay(addDays(today, 14))).length,
  };

  const selectTask = (t: GanttTask | null) => {
    setSelectedId(t?.id ?? null);
    if (t) setPanelOpen(true);
  };
  const newTask = () => {
    const id = `task-${Date.now()}`;
    const t: GanttTask = {
      id, name: "New task", group: groups[0]?.id ?? "discovery", team: teams[0]?.id,
      start: today, end: addDays(today, 6), progress: 0, assignee: "emma-collins",
    };
    commit([...tasks, t], { id, start: t.start, end: t.end, kind: "add" }, `Added New task, ${fmtDay(t.start)} to ${fmtDay(t.end)}`);
    setSelectedId(id);
    setPanelOpen(true);
  };
  const undo = () => {
    const prev = history.current[history.current.length - 1];
    if (!prev) return;
    history.current = history.current.slice(0, -1);
    if (!props.tasks) setInnerTasks(prev);
    const first = prev[0];
    if (first) props.onTasksChange?.(prev, { id: first.id, start: first.start, end: first.end, kind: "undo" });
    setStatus("Undid the last change");
  };
  const reset = () => {
    commit(initial.current, { id: initial.current[0]?.id ?? "", start: today, end: today, kind: "reset" }, "Plan reset");
    setSelectedId(null);
  };
  const toggleLane = (id: string) => {
    const next = collapsed.includes(id) ? collapsed.filter((c) => c !== id) : [...collapsed, id];
    if (!props.collapsed) setInnerCollapsed(next);
    props.onCollapsedChange?.(next);
  };
  const setZoom = (z: GanttZoom) => {
    if (!props.zoom) setInnerZoom(z);
    props.onZoomChange?.(z);
  };

  const sidebar = (
    <Sidebar labels={labels} workspace={props.workspace ?? "Waypoint"} title={title} view={view}
      milestones={milestones} selectedId={selectedId} counts={counts} savedView={savedView}
      onView={(v) => { setView(v); setSidebarSheet(false); }}
      onMilestone={(t) => { setView("timeline"); selectTask(t); setSidebarSheet(false); }}
      onSavedView={(id) => setSavedView((s) => (s === id ? null : id))} />
  );

  return (
    <div ref={rootRef} className={`relative flex h-full min-h-0 w-full overflow-hidden bg-[color:var(--surface-muted)] font-sans text-[13px] text-foreground antialiased ${props.className ?? ""}`}>
      {sidebar}
      {sidebarSheet && (
        <div className="absolute inset-0 z-[60] min-[900px]:hidden">
          <button type="button" aria-label="Close sidebar" className="absolute inset-0 bg-black/30" onClick={() => setSidebarSheet(false)} />
          <div className="absolute inset-y-0 start-0 flex shadow-[var(--shadow-floating)] [&>aside]:flex">{sidebar}</div>
        </div>
      )}
      <div className="flex min-w-0 flex-1 gap-2 p-2 ps-0 max-[899px]:ps-2 max-[599px]:p-0">
        <main className="relative flex min-w-0 flex-1 flex-col overflow-hidden rounded-xl border border-border bg-surface max-[599px]:rounded-none max-[599px]:border-0">
          <Header labels={labels} title={title} view={view} meta={meta} panelOpen={panelOpen}
            showNewTask={view !== "timeline"} copied={copied}
            onShare={() => { void navigator.clipboard?.writeText(window.location.href); setCopied(true); setTimeout(() => setCopied(false), 1600); }}
            onPanel={() => setPanelOpen((o) => !o)} onNewTask={newTask} onMenu={() => setSidebarSheet(true)} />
          {view !== "updates" && (
            <Toolbar labels={labels} filter={filter} owners={owners} grouping={grouping} zoom={zoom}
              showZoom={view === "timeline"} onFilter={setFilter} onOwners={setOwners}
              onGrouping={setGrouping} onZoom={setZoom}
              onToday={() => { setScrollSignal((s) => s + 1); setStatus(`${labels.todayIs} ${fmtDay(today)}`); }} />
          )}
          {view === "timeline" && (
            <>
              <Chart lanes={lanes} allTasks={tasks} rangeStart={range.start} rangeDays={range.days}
                dayW={DAY_W[zoom]} today={today} collapsed={collapsed} selectedId={selectedId}
                scrollSignal={scrollSignal} narrow={rootW < 900}
                onToggleLane={toggleLane} onSelect={selectTask}
                onCommit={(id, start, end, kind) => {
                  const t = tasks.find((x) => x.id === id);
                  patchTask(id, { start, end }, kind,
                    `${t?.name ?? id} now ${fmtDay(start)} to ${fmtDay(end)} (${diffDays(start, end) + 1} days)`);
                }} />
              <footer className="flex h-16 shrink-0 [@media(max-height:640px)]:h-12 items-center gap-3 border-t border-[color:var(--border-subtle)] px-4 min-[600px]:px-8">
                <button type="button" onClick={newTask}
                  className="flex h-9 max-[599px]:h-11 max-[599px]:-ms-1 items-center gap-1.5 rounded-[14px] min-[600px]:rounded-full bg-accent px-3.5 font-medium text-[color:var(--accent-foreground)] hover:bg-[color:var(--accent-strong)]">
                  <Plus size={15} strokeWidth={1.5} />{labels.newTask}
                </button>
                <p role="status" className="min-w-0 truncate text-[color:var(--text-muted)] max-[599px]:hidden">{status}</p>
                <div className="ms-auto flex items-center gap-1">
                  <button type="button" onClick={undo} className="flex h-9 items-center gap-1.5 rounded-full px-3 text-[color:var(--text-secondary)] hover:bg-surface-muted">
                    <Undo2 size={15} strokeWidth={1.5} /><span className="max-[599px]:hidden">{labels.undo}</span>
                  </button>
                  <button type="button" onClick={reset} className="flex h-9 items-center gap-1.5 rounded-full px-3 text-[color:var(--text-secondary)] hover:bg-surface-muted">
                    <RotateCcw size={15} strokeWidth={1.5} /><span className="max-[599px]:hidden">{labels.reset}</span>
                  </button>
                </div>
              </footer>
            </>
          )}
          {view === "list" && (
            <ListView lanes={lanes} allTasks={tasks} teams={teams} today={today} selectedId={selectedId} onSelect={selectTask} />
          )}
          {view === "updates" && (
            <UpdatesView updates={props.updates ?? UPDATES} allTasks={tasks} today={today} onSelect={selectTask} />
          )}
          <span className="sr-only" role="status">{status}</span>
        </main>
        {panelOpen && (
          <Panel labels={labels} title={title} tasks={tasks} groups={groups} teams={teams} today={today}
            selected={selected} updates={props.updates ?? UPDATES}
            onSelect={selectTask}
            onEdit={(t) => patchTask(t.id, t, "edit", `Updated ${t.name}`)}
            onDelete={(id) => {
              const t = tasks.find((x) => x.id === id);
              commit(tasks.filter((x) => x.id !== id),
                { id, start: t?.start ?? today, end: t?.end ?? today, kind: "delete" }, `Deleted ${t?.name ?? id}`);
              setSelectedId(null);
            }} />
        )}
      </div>
    </div>
  );
}
export default GanttTimeline;
