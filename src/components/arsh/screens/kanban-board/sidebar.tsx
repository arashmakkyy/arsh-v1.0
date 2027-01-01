import { useState } from "react";
import { cn } from "./cn";
import type { KanbanBoardLabels } from "./labels";
import type { KanbanPerson, KanbanProject } from "./types";
import { Glyph, Menu, MenuRow, Orb, ToneGlyph, WorkspaceMark } from "./ui";

export type KanbanView = { kind: "my" | "cycle" | "all" } | { kind: "project"; id: string };

interface SidebarProps {
  workspace: string;
  labels: KanbanBoardLabels;
  view: KanbanView;
  projects: KanbanProject[];
  openCounts: Record<string, number>;
  myCount: number;
  cycleCount: number;
  cycleName: string;
  cycleDaysLeft: number;
  cycleDone: number;
  cycleTotal: number;
  cycleDay: number;
  cycleLength: number;
  user: KanbanPerson;
  collapsed?: boolean;
  sheet?: boolean;
  onNavigate: (view: KanbanView) => void;
  onNewIssue: () => void;
  onToggleCollapse?: () => void;
  onCloseSheet?: () => void;
}

const rowCls = "flex h-8 w-full items-center gap-2 rounded-[8px] ps-3 pe-2.5 text-start text-[13px] leading-[18px] text-foreground transition-colors hover:bg-[color-mix(in_oklab,var(--foreground)_4%,transparent)]";
const activeCls = "bg-[color-mix(in_oklab,var(--foreground)_6%,transparent)] hover:bg-[color-mix(in_oklab,var(--foreground)_6%,transparent)]";

export function Sidebar(p: SidebarProps) {
  const L = p.labels;
  const [pinnedOpen, setPinnedOpen] = useState(true);
  const [boardsOpen, setBoardsOpen] = useState(true);
  const pinned = p.projects.filter((pr) => pr.pinned);
  const boards = p.projects.filter((pr) => !pr.pinned);

  if (p.collapsed && !p.sheet) {
    const railBtn = (label: string, icon: string, active: boolean, onClick: () => void) => (
      <button type="button" aria-label={label} title={label} onClick={onClick}
        className={cn("grid size-9 place-items-center rounded-[10px] text-secondary transition-colors hover:bg-[color-mix(in_oklab,var(--foreground)_4%,transparent)] hover:text-foreground", active && "bg-[color-mix(in_oklab,var(--foreground)_6%,transparent)] text-foreground")}>
        <Glyph name={icon} size={16} />
      </button>
    );
    return (
      <div className="flex h-full w-14 shrink-0 flex-col items-center gap-1 py-2.5">
        <span className="mb-2 grid size-9 place-items-center text-foreground"><WorkspaceMark size={22} /></span>
        {railBtn(L.myIssues, "userCircle", p.view.kind === "my", () => p.onNavigate({ kind: "my" }))}
        {railBtn(L.currentCycle, "cycle", p.view.kind === "cycle", () => p.onNavigate({ kind: "cycle" }))}
        {railBtn(L.allIssues, "layers", p.view.kind === "all", () => p.onNavigate({ kind: "all" }))}
        {railBtn(L.pinned, "pin", false, () => p.onToggleCollapse?.())}
        <div className="mt-auto"><Orb name={p.user.name} size={28} /></div>
      </div>
    );
  }

  const navRow = (label: string, icon: string, count: number | undefined, active: boolean, onClick: () => void) => (
    <button type="button" onClick={onClick} aria-current={active ? "page" : undefined} className={cn(rowCls, active && activeCls)}>
      <Glyph name={icon} size={16} className="text-muted" />
      <span className="min-w-0 flex-1 truncate"><bdi>{label}</bdi></span>
      {count !== undefined ? <span className="text-muted tabular-nums"><bdi dir="ltr">{count}</bdi></span> : null}
    </button>
  );
  const projectRow = (pr: KanbanProject) => (
    <button key={pr.id} type="button" onClick={() => p.onNavigate({ kind: "project", id: pr.id })}
      aria-current={p.view.kind === "project" && p.view.id === pr.id ? "page" : undefined}
      className={cn(rowCls, p.view.kind === "project" && p.view.id === pr.id && activeCls)}>
      <ToneGlyph icon={pr.icon} tone={pr.pinned ? "neutral" : pr.tone} size={16} />
      <span className="min-w-0 flex-1 truncate"><bdi>{pr.name}</bdi></span>
      <span className="text-muted tabular-nums"><bdi dir="ltr">{p.openCounts[pr.id] ?? 0}</bdi></span>
    </button>
  );
  const sectionHead = (label: string, icon: string | undefined, open: boolean, toggle: () => void, action?: React.ReactNode) => (
    <div className="flex h-[30px] items-center ps-2 pe-1">
      <button type="button" onClick={toggle} aria-expanded={open}
        className="flex h-[22px] items-center gap-1.5 rounded-[6px] px-1 text-[13px] leading-[18px] text-secondary transition-colors hover:text-foreground">
        {icon ? <Glyph name={icon} size={16} className="text-muted" /> : null}
        <bdi>{label}</bdi>
      </button>
      <span className="ms-auto">{action}</span>
    </div>
  );

  return (
    <div className="flex h-full w-[248px] shrink-0 flex-col px-2 pb-2">
      <div className="relative flex items-center">
        <Menu width={248} trigger={
          <button type="button" className="flex h-9 w-full items-center gap-2 rounded-[10px] ps-[9px] pe-10 text-start transition-colors hover:bg-[color-mix(in_oklab,var(--foreground)_4%,transparent)]">
            <WorkspaceMark size={22} className="text-foreground" />
            <span className="min-w-0 truncate text-[13px] leading-[18px] font-medium text-foreground"><bdi>{p.workspace}</bdi></span>
            <Glyph name="chevDown" size={14} className="text-muted" />
          </button>
        }>
          <MenuRow checked>
            <WorkspaceMark size={20} className="text-foreground" />
            <span className="flex min-w-0 flex-col">
              <span className="font-medium"><bdi>{p.workspace}</bdi></span>
              <span className="text-[12px] leading-4 text-muted"><bdi>{L.productTeam} · 8 {L.members}</bdi></span>
            </span>
          </MenuRow>
          <MenuRow>
            <span aria-hidden="true" className="grid size-5 place-items-center text-foreground">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2 21 7v10l-9 5-9-5V7l9-5Zm0 2.3L5.2 8 12 11.7 18.8 8 12 4.3ZM5 9.7v6.1l6 3.3v-6.1L5 9.7Zm14 0-6 3.3v6.1l6-3.3V9.7Z" /></svg>
            </span>
            <span className="flex min-w-0 flex-col">
              <span className="font-medium"><bdi>Quarry</bdi></span>
              <span className="text-[12px] leading-4 text-muted"><bdi>{L.sideProject} · 2 {L.members}</bdi></span>
            </span>
          </MenuRow>
        </Menu>
        <button type="button" aria-label={p.sheet ? L.closeDetails : L.collapseSidebar}
          onClick={p.sheet ? p.onCloseSheet : p.onToggleCollapse}
          className="absolute end-0 grid size-8 place-items-center rounded-[10px] text-secondary transition-colors hover:bg-[color-mix(in_oklab,var(--foreground)_4%,transparent)] hover:text-foreground">
          <Glyph name={p.sheet ? "x" : "collapse"} size={16} />
        </button>
      </div>

      <button type="button" onClick={p.onNewIssue}
        className="mx-1 mt-2 flex h-8 items-center justify-center gap-2 rounded-[12px] border border-foreground bg-foreground px-3 text-[13px] leading-[18px] text-background transition-transform active:scale-[0.98]">
        <Glyph name="plus" size={16} />
        <bdi>{L.newIssue}</bdi>
      </button>

      <nav className="mt-4 flex flex-col gap-px" aria-label={L.boards}>
        {navRow(L.myIssues, "userCircle", p.myCount, p.view.kind === "my", () => p.onNavigate({ kind: "my" }))}
        {navRow(L.currentCycle, "cycle", p.cycleCount, p.view.kind === "cycle", () => p.onNavigate({ kind: "cycle" }))}
        {navRow(L.allIssues, "layers", undefined, p.view.kind === "all", () => p.onNavigate({ kind: "all" }))}
      </nav>

      <div className="mt-3">
        {sectionHead(L.pinned, "pin", pinnedOpen, () => setPinnedOpen((v) => !v))}
        {pinnedOpen ? <div className="flex flex-col gap-px">{pinned.map(projectRow)}</div> : null}
      </div>
      <div className="mt-2">
        {sectionHead(L.boards, undefined, boardsOpen, () => setBoardsOpen((v) => !v),
          <button type="button" aria-label={L.newProject}
            className="grid size-8 place-items-center rounded-[10px] text-secondary transition-colors hover:bg-[color-mix(in_oklab,var(--foreground)_4%,transparent)] hover:text-foreground">
            <Glyph name="plus" size={14} />
          </button>)}
        {boardsOpen ? <div className="flex flex-col gap-px">{boards.map(projectRow)}</div> : null}
      </div>

      <div className="mt-auto flex flex-col gap-2">
        <button type="button" onClick={() => p.onNavigate({ kind: "cycle" })}
          aria-current={p.view.kind === "cycle" ? "page" : undefined}
          className={cn("flex w-full flex-col gap-2 rounded-[10px] px-3 py-2.5 text-start transition-colors hover:bg-[color-mix(in_oklab,var(--foreground)_4%,transparent)]",
            p.view.kind === "cycle" && activeCls)}>
          <span className="flex w-full items-center gap-2">
            <Glyph name="cycle" size={16} className="text-secondary" />
            <span className="flex-1 text-[13px] leading-[18px] font-medium text-foreground"><bdi>{p.cycleName}</bdi></span>
            <span className="text-[12px] leading-4 text-muted"><bdi dir="ltr">{p.cycleDaysLeft} {L.daysLeft}</bdi></span>
          </span>
          <span aria-hidden="true" className="h-[3px] w-full overflow-hidden rounded-full bg-[color-mix(in_oklab,var(--foreground)_10%,transparent)]">
            <span className="block h-full rounded-full bg-foreground transition-[width] duration-500"
              style={{ width: `${p.cycleTotal ? Math.min(100, (p.cycleDone / p.cycleTotal) * 100) : 0}%` }} />
          </span>
          <span className="flex w-full items-center text-[12px] leading-4 text-muted">
            <span className="flex-1"><bdi dir="ltr">{p.cycleDone} {L.of} {p.cycleTotal} {L.points}</bdi></span>
            <span><bdi dir="ltr">{L.dayOf.replace("{day}", String(p.cycleDay)).replace("{total}", String(p.cycleLength))}</bdi></span>
          </span>
        </button>
        <button type="button" className="flex h-11 w-full items-center gap-2.5 rounded-[10px] px-1.5 text-start transition-colors hover:bg-[color-mix(in_oklab,var(--foreground)_4%,transparent)]">
          <Orb name={p.user.name} size={28} />
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="truncate text-[13px] leading-[18px] font-medium text-foreground"><bdi>{p.user.name}</bdi></span>
            {p.user.email ? <span className="truncate text-[12px] leading-4 text-muted"><bdi dir="ltr">{p.user.email}</bdi></span> : null}
          </span>
          <Glyph name="chevronsUpDown" size={14} className="text-muted" />
        </button>
      </div>
    </div>
  );
}
