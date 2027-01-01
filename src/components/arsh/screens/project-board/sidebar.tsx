import { ArrowUpDown, ChevronDown, ClipboardList, Folder, FolderPlus, House, Inbox, Keyboard, LogOut, PanelLeft, Plus } from "lucide-react";
import { cn } from "./cn";
import { PEOPLE, USER } from "./data";
import { HealthRing, ProjectGlyph, WorkspaceMark } from "./glyphs";
import type { ProjectBoardLabels } from "./labels";
import type { BoardView, Project } from "./types";
import { FOCUS, Orb, PickMenu } from "./ui";

export interface ProjectSummary { project: Project; pct: number; next?: { name: string; date: string }; open: number }

interface SidebarProps {
  L: ProjectBoardLabels; view: BoardView; projectId: string;
  summaries: ProjectSummary[]; myCount: number; inboxCount: number;
  milestoneName?: string; milestoneOpen: number; collapsed: boolean;
  onView: (v: BoardView) => void; onProject: (id: string) => void;
  onMilestone: () => void; onCollapse: () => void; onShortcuts: () => void;
  onNewProject: () => void;
}

const ROW = `flex w-full items-center gap-2.5 rounded-lg px-3 text-start text-[13px] leading-[18.2px] transition-colors ${FOCUS}`;

export function Sidebar(p: SidebarProps) {
  const { L } = p;
  if (p.collapsed) {
    return (
      <aside className="flex w-14 shrink-0 flex-col items-center px-2 pb-2 pt-2.5 max-[899px]:hidden">
        <button type="button" aria-label={L.workspace} onClick={p.onCollapse}
          className={cn("grid size-9 place-items-center rounded-[10px] text-foreground hover:bg-surface-muted", FOCUS)}>
          <WorkspaceMark size={22} />
        </button>
        <nav className="mt-4 flex flex-col gap-1">
          {([
            { v: "mytasks" as BoardView, icon: ClipboardList, label: L.myTasks },
            { v: "inbox" as BoardView, icon: Inbox, label: L.inbox },
            { v: "project" as BoardView, icon: Folder, label: L.projects },
          ]).map(({ v, icon: Icon, label }) => (
            <button key={v} type="button" aria-label={label} title={label} onClick={() => p.onView(v)}
              className={cn("grid size-8 place-items-center rounded-lg text-muted hover:bg-surface-muted hover:text-foreground", FOCUS)}>
              <Icon size={16} strokeWidth={1.5} aria-hidden="true" />
            </button>
          ))}
        </nav>
        <div className="mt-auto"><Orb person={USER} size={26} /></div>
      </aside>
    );
  }
  const nav = (v: BoardView, label: string, count: number, Icon: typeof Inbox) => (
    <button type="button" onClick={() => p.onView(v)} aria-current={p.view === v ? "page" : undefined}
      className={cn(ROW, "h-8", p.view === v
        ? "bg-foreground/[0.07] text-foreground"
        : "text-secondary hover:bg-surface-muted")}>
      <Icon size={16} strokeWidth={1.5} className="shrink-0 text-muted" aria-hidden="true" />
      <span className="min-w-0 flex-1 truncate">{label}</span>
      <span className="text-xs leading-[16.8px] text-muted"><bdi dir="ltr">{count}</bdi></span>
    </button>
  );
  return (
    <aside className="flex w-[248px] shrink-0 flex-col px-2 pb-2 pt-2.5 max-[899px]:hidden">
      <div className="flex items-center gap-1">
        <PickMenu label={L.workspace} width={254} onPick={(v) => {
            if (v === "home") p.onView("project");
            else if (v === "new") p.onNewProject();
            else p.onShortcuts();
          }}
          options={[
            { value: "home", label: L.home, icon: <House size={16} strokeWidth={1.5} className="text-muted" aria-hidden="true" /> },
            { value: "new", label: L.newProject, icon: <FolderPlus size={16} strokeWidth={1.5} className="text-muted" aria-hidden="true" /> },
            { value: "keys", label: L.keyboardShortcuts, icon: <Keyboard size={16} strokeWidth={1.5} className="text-muted" aria-hidden="true" /> },
          ]}
          trigger={
            <button type="button" className={cn("flex h-9 min-w-0 flex-1 items-center gap-2.5 rounded-[10px] px-2 text-start hover:bg-surface-muted data-[state=open]:bg-surface-muted", FOCUS)}>
              <WorkspaceMark size={22} className="text-foreground" />
              <span className="truncate text-[13px] font-medium leading-[17.55px] text-foreground">{L.workspace}</span>
              <ChevronDown size={14} strokeWidth={1.5} className="shrink-0 text-muted" aria-hidden="true" />
            </button>
          } />
        <button type="button" aria-label={L.collapseSidebar} title={L.collapseSidebar} onClick={p.onCollapse}
          className={cn("grid size-8 shrink-0 place-items-center rounded-xl text-secondary hover:bg-surface-muted hover:text-foreground", FOCUS)}>
          <PanelLeft size={16} strokeWidth={1.5} aria-hidden="true" />
        </button>
      </div>
      <nav className="mt-1.5 flex flex-col gap-px">
        {nav("mytasks", L.myTasks, p.myCount, ClipboardList)}
        {nav("inbox", L.inbox, p.inboxCount, Inbox)}
      </nav>
      <div className="mt-1 flex h-8 items-center gap-2.5 px-3">
        <Folder size={16} strokeWidth={1.5} className="shrink-0 text-muted" aria-hidden="true" />
        <span className="text-[13px] leading-[18.2px] text-muted">{L.projects}</span>
        <button type="button" aria-label={L.newProject} title={L.newProject} onClick={p.onNewProject}
          className={cn("ms-auto grid size-8 place-items-center rounded-xl text-secondary hover:bg-surface-muted hover:text-foreground", FOCUS)}>
          <Plus size={14} strokeWidth={1.5} aria-hidden="true" />
        </button>
      </div>
      <div className="flex flex-col gap-px">
        {p.summaries.map(({ project, pct, next }) => {
          const active = p.view === "project" && p.projectId === project.id;
          return (
            <div key={project.id}>
              <button type="button" onClick={() => p.onProject(project.id)}
                aria-current={active ? "page" : undefined}
                aria-label={`${project.name}, ${pct}% complete, ${project.health.toLowerCase()}`}
                className={cn("flex h-[49px] w-full items-start gap-2 rounded-lg px-3 pt-2 text-start transition-colors", FOCUS,
                  active ? "bg-foreground/[0.07]" : "hover:bg-surface-muted")}>
                <ProjectGlyph icon={project.icon} tone={project.tone} className="mt-0.5" />
                <span className="min-w-0 flex-1">
                  <span className={cn("block truncate text-[13px] leading-5", active ? "text-foreground" : "text-secondary")}>
                    {project.name}
                  </span>
                  {next ? (
                    <span className="block truncate text-xs leading-4 text-muted">
                      <bdi dir="ltr">{next.date}</bdi> · {next.name}
                    </span>
                  ) : null}
                </span>
                <HealthRing health={project.health} pct={pct} />
              </button>
              {active && p.milestoneName ? (
                <button type="button" onClick={p.onMilestone}
                  className={cn("flex h-8 w-full items-center gap-2.5 rounded-lg ps-8 pe-3 text-start text-[13px] leading-[18.2px] text-secondary transition-colors hover:bg-surface-muted", FOCUS)}>
                  <ClipboardList size={16} strokeWidth={1.5} className="shrink-0 text-muted" aria-hidden="true" />
                  <span className="min-w-0 flex-1 truncate">{p.milestoneName}</span>
                  <span className="text-[13px] text-muted"><bdi dir="ltr">{p.milestoneOpen}</bdi></span>
                </button>
              ) : null}
            </div>
          );
        })}
      </div>
      <div className="mt-auto">
        <PickMenu label={PEOPLE[USER]!.name} width={254} onPick={() => undefined}
          header={(
            <div className="mb-1.5 flex items-center gap-2.5 border-b border-border-subtle px-2.5 pb-2.5 pt-1.5">
              <Orb person={USER} size={26} />
              <span className="min-w-0">
                <span className="block truncate text-[13px] font-medium leading-[17.55px] text-foreground">{PEOPLE[USER]!.name}</span>
                <span className="block truncate text-xs leading-[16.8px] text-muted"><bdi dir="ltr">emma@tidewater.studio</bdi></span>
              </span>
            </div>
          )}
          options={[{ value: "signout", label: L.signOut,
            icon: <LogOut size={15} strokeWidth={1.5} className="text-muted rtl:-scale-x-100" aria-hidden="true" /> }]}
          trigger={
            <button type="button" className={cn("flex h-11 w-full items-center gap-2.5 rounded-[10px] px-1.5 text-start hover:bg-surface-muted data-[state=open]:bg-surface-muted", FOCUS)}>
              <Orb person={USER} size={26} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[13px] font-medium leading-[17.55px] text-foreground">{PEOPLE[USER]!.name}</span>
                <span className="block truncate text-xs leading-[16.8px] text-muted"><bdi dir="ltr">emma@tidewater.studio</bdi></span>
              </span>
              <ArrowUpDown size={14} strokeWidth={1.5} className="shrink-0 text-muted" aria-hidden="true" />
            </button>
          } />
      </div>
    </aside>
  );
}
