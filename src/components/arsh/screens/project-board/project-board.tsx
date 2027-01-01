import * as Dialog from "@radix-ui/react-dialog";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Menu } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { ActivityView, InboxView } from "./activity";
import { cn } from "./cn";
import { ACTIVITY, INBOX, PROJECTS, TASKS, USER } from "./data";
import { DEFAULT_LABELS } from "./labels";
import { motionTokens } from "./motion";
import { Overview } from "./overview";
import { TaskPanel, TeamPanel } from "./panel";
import { CURRENT, makeHandlers, summarize } from "./logic";
import { Sidebar } from "./sidebar";
import { MyTasksView, TasksView } from "./tasks";
import type { BoardTask, BoardView, Health, InboxItem, ProjectBoardProps, ProjectTab } from "./types";
import { HeaderActions, ShortcutsDialog } from "./chrome";
import { FOCUS, Segmented } from "./ui";

export function ProjectBoard({ defaultProject = "checkout", onTaskMove, labels, className }: ProjectBoardProps) {
  const L = useMemo(() => ({ ...DEFAULT_LABELS, ...labels }), [labels]);
  const reduce = useReducedMotion();
  const [view, setView] = useState<BoardView>("project");
  const [projectId, setProjectId] = useState(
    PROJECTS.some((p) => p.id === defaultProject) ? defaultProject : "checkout");
  const [tab, setTab] = useState<ProjectTab>("overview");
  const [tasks, setTasks] = useState<BoardTask[]>(TASKS);
  const [health, setHealth] = useState<Record<string, Health>>(
    Object.fromEntries(PROJECTS.map((p) => [p.id, p.health])));
  const [milestones, setMilestones] = useState<Record<string, string>>(CURRENT);
  const [panelOpen, setPanelOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [collapsed, setCollapsed] = useState(false);
  const [navOpen, setNavOpen] = useState(false);
  const [shareState, setShareState] = useState<"idle" | "copied" | "failed">("idle");
  const [inbox, setInbox] = useState<InboxItem[]>(INBOX);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [announce, setAnnounce] = useState("");
  const [tasksMilestone, setTasksMilestone] = useState<string | undefined>(undefined);

  const project = PROJECTS.find((p) => p.id === projectId)!;
  const projectTasks = tasks.filter((t) => t.project === projectId);
  const open = projectTasks.filter((t) => t.stage !== "Done").length;
  const pct = projectTasks.length
    ? Math.round((projectTasks.filter((t) => t.stage === "Done").length / projectTasks.length) * 100) : 0;
  const milestoneId = milestones[projectId] ?? project.milestones[0]!.id;
  const milestoneTasks = projectTasks.filter((t) => t.milestone === milestoneId);
  const selected = selectedId ? tasks.find((t) => t.id === selectedId) : undefined;
  const myTasks = tasks.filter((t) => t.assignee === USER);
  const unread = inbox.filter((i) => i.unread).length;

  const summaries = summarize(tasks, health, milestones);

  const patch = (next: BoardTask) => {
    setTasks((s) => s.map((t) => (t.id === next.id ? next : t)));
    const prev = tasks.find((t) => t.id === next.id);
    if (prev && prev.stage !== next.stage) {
      onTaskMove?.({ id: next.id, title: next.title, stage: next.stage });
      setAnnounce(`${next.title} → ${next.stage}`);
    }
  };
  const handlers = makeHandlers({
    setTasks, patch,
    open: (t) => { setSelectedId(t.id); setPanelOpen(true); },
    announce: setAnnounce,
  });

  const newTask = () => {
    const prefix = projectTasks[0]?.code.split("-")[0] ?? "TSK";
    const max = Math.max(0, ...projectTasks.map((t) => Number(t.code.split("-")[1]) || 0));
    const task: BoardTask = {
      id: `new-${Date.now()}`, code: `${prefix}-${max + 1}`, project: projectId,
      milestone: milestoneId, title: L.untitledTask, stage: "Planned",
      priority: "Medium", due: project.milestones.find((m) => m.id === milestoneId)?.date ?? "Nov 20",
      assignee: USER, comments: 0, subtasks: [], commentList: [],
    };
    setTasks((s) => [task, ...s]);
    setSelectedId(task.id);
    setPanelOpen(true);
  };

  const share = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setShareState("copied");
    } catch { setShareState("failed"); }
    window.setTimeout(() => setShareState("idle"), 1800);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (el.closest("input, textarea, [contenteditable]")) return;
      if (e.key.toLowerCase() === "c" && !e.metaKey && !e.ctrlKey && view === "project") newTask();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const openByTitle = (title: string) => {
    const t = tasks.find((x) => title.includes(x.title) || x.title.includes(title.replace(/^#\d+ /, "")));
    if (t) { setProjectId(t.project); setView("project"); setSelectedId(t.id); setPanelOpen(true); }
  };

  const sidebar = (
    <Sidebar L={L} view={view} projectId={projectId} summaries={summaries}
      myCount={myTasks.filter((t) => t.stage !== "Done").length} inboxCount={unread}
      milestoneName={project.milestones.find((m) => m.id === milestoneId)?.name}
      milestoneOpen={milestoneTasks.filter((t) => t.stage !== "Done").length}
      collapsed={collapsed}
      onView={(v) => { setView(v); setNavOpen(false); }}
      onProject={(id) => { setProjectId(id); setView("project"); setTab("overview"); setNavOpen(false); }}
      onMilestone={() => { setTasksMilestone(milestoneId); setTab("tasks"); }}
      onCollapse={() => setCollapsed((v) => !v)}
      onShortcuts={() => setShortcutsOpen(true)}
      onNewProject={() => undefined} />
  );

  const headerRight = (
    <HeaderActions L={L}
      showShare={view === "project"} shareState={shareState}
      onShare={() => void share()}
      showNewTask={view !== "inbox" && !(view === "project" && tab === "overview")}
      onNewTask={newTask}
      showMarkRead={view === "inbox"} markReadDisabled={unread === 0}
      onMarkRead={() => setInbox((s) => s.map((i) => ({ ...i, unread: false })))}
      panelOpen={panelOpen} onTogglePanel={() => setPanelOpen((v) => !v)} />
  );

  const fade = reduce ? motionTokens.reduced.fade : { duration: motionTokens.duration.standard, ease: motionTokens.ease.enter };
  const contentKey = view === "project" ? `${projectId}-${tab}` : view;

  return (
    <div className={cn("flex h-full min-h-0 w-full bg-background font-[family-name:var(--font-body)] text-foreground", className)}>
      {sidebar}
      <main className="flex min-w-0 flex-1 flex-col overflow-hidden rounded-xl border border-border bg-surface max-[899px]:rounded-none max-[899px]:border-0 min-[900px]:my-2 min-[900px]:me-2">
        <header className={cn("flex h-[73px] shrink-0 items-center gap-2 px-8 max-[899px]:h-16 max-[899px]:px-4",
          view !== "project" && "border-b border-border-subtle")}>
          <button type="button" aria-label={L.openNavigation} onClick={() => setNavOpen(true)}
            className={cn("grid size-8 shrink-0 place-items-center rounded-xl text-secondary hover:bg-surface-muted min-[900px]:hidden", FOCUS)}>
            <Menu size={18} strokeWidth={1.5} aria-hidden="true" />
          </button>
          {view === "project" ? (
            <Segmented fixed label={project.name} value={tab} onChange={(v) => { if (v === "tasks") setTasksMilestone(undefined); setTab(v); }} options={[
              { value: "overview", label: L.overview },
              { value: "tasks", label: <>{L.tasks}<span className="hidden text-muted min-[680px]:inline"><bdi dir="ltr">{open}</bdi></span></> },
              { value: "activity", label: L.activity },
            ]} />
          ) : (
            <h1 className="flex items-baseline gap-2.5 text-[15px] font-semibold leading-5 text-foreground">
              {view === "mytasks" ? L.myTasks : L.inbox}
              <span className="text-[13px] font-normal text-muted">
                <bdi dir="ltr">{view === "mytasks" ? myTasks.filter((t) => t.stage !== "Done").length : unread}</bdi>{" "}
                {view === "mytasks" ? L.open : L.unread}
              </span>
            </h1>
          )}
          {headerRight}
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto">
          <div className={cn("mx-auto w-full max-w-[1040px] px-8 pb-10 max-[899px]:px-4",
            view === "project" && tab === "overview" ? "pt-[37px] max-[899px]:pt-[18px]"
              : view === "project" ? "pt-9 max-[899px]:pt-4" : "pt-5 max-[899px]:pt-4")}>
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={contentKey} initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                exit={{ opacity: 0 }} transition={fade}>
                {view === "project" && tab === "overview" ? (
                  <Overview L={L} project={project} health={health[projectId] ?? project.health}
                    pct={pct} open={open} milestoneId={milestoneId}
                    tasks={[...milestoneTasks.filter((t) => t.stage !== "Done"),
                      ...milestoneTasks.filter((t) => t.stage === "Done").slice(0, 1)].slice(0, 7)}
                    done={milestoneTasks.filter((t) => t.stage === "Done").length}
                    total={milestoneTasks.length} handlers={handlers} selectedId={selectedId ?? undefined}
                    onHealth={(h) => setHealth((s) => ({ ...s, [projectId]: h }))}
                    onMilestone={(id) => setMilestones((s) => ({ ...s, [projectId]: id }))}
                    onAllTasks={() => { setTasksMilestone(milestoneId); setTab("tasks"); }}
                    onNewTask={newTask} />
                ) : null}
                {view === "project" && tab === "tasks" ? (
                  <TasksView key={`${projectId}-${tasksMilestone ?? "all"}`} L={L} project={project}
                    tasks={projectTasks} handlers={handlers} selectedId={selectedId ?? undefined}
                    initialMilestone={tasksMilestone} />
                ) : null}
                {view === "project" && tab === "activity" ? (
                  <ActivityView L={L} events={ACTIVITY.filter((e) => e.project === projectId)}
                    onOpenTask={openByTitle} />
                ) : null}
                {view === "mytasks" ? (
                  <MyTasksView L={L} tasks={myTasks} handlers={handlers} selectedId={selectedId ?? undefined} />
                ) : null}
                {view === "inbox" ? <InboxView items={inbox} onOpenTask={openByTitle} /> : null}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </main>
      {panelOpen ? (
        <aside className="my-2 me-2 hidden w-[328px] shrink-0 overflow-y-auto rounded-xl border border-border bg-surface min-[1080px]:block"
          aria-label={selected ? selected.title : L.team}>
          {selected ? (
            <TaskPanel L={L} task={selected}
              project={PROJECTS.find((p) => p.id === selected.project)!}
              onBack={() => setSelectedId(null)} onPatch={patch} onToggle={handlers.onToggle} />
          ) : <TeamPanel L={L} project={project} />}
        </aside>
      ) : null}
      <Dialog.Root open={panelOpen} onOpenChange={setPanelOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-40 bg-foreground/30 min-[1080px]:hidden" />
          <Dialog.Content aria-label={selected ? selected.title : L.team}
            className="fixed inset-y-0 end-0 z-50 w-[min(360px,92vw)] overflow-y-auto bg-surface shadow-xl outline-none min-[1080px]:hidden">
            <Dialog.Title className="sr-only">{selected ? selected.title : L.team}</Dialog.Title>
            {selected ? (
              <TaskPanel L={L} task={selected}
                project={PROJECTS.find((p) => p.id === selected.project)!}
                onBack={() => setSelectedId(null)} onPatch={patch} onToggle={handlers.onToggle} />
            ) : <TeamPanel L={L} project={project} />}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
      <Dialog.Root open={navOpen} onOpenChange={setNavOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-40 bg-foreground/30 min-[900px]:hidden" />
          <Dialog.Content aria-label={L.projects}
            className="fixed inset-y-0 start-0 z-50 flex w-[264px] bg-background shadow-xl outline-none min-[900px]:hidden [&>aside]:flex">
            <Dialog.Title className="sr-only">{L.projects}</Dialog.Title>
            {sidebar}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
      <ShortcutsDialog L={L} open={shortcutsOpen} onOpenChange={setShortcutsOpen} />
      <span role="status" className="sr-only">{announce}</span>
    </div>
  );
}
