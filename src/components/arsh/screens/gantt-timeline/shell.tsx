import { useState, type ReactNode } from "react";
import {
  ArrowUpDown, CalendarDays, ChartGantt, ChevronDown, CircleUserRound, Flag,
  History, Link, Menu, PanelLeft, PanelRight, Plus, SlidersHorizontal, TriangleAlert,
} from "lucide-react";
import { Avatar } from "./avatar";
import { fmtDay } from "./dates";
import type { GanttLabels, GanttTask } from "./types";

export type GanttView = "timeline" | "list" | "updates";

export function WorkspaceMark() {
  return (
    <span aria-hidden className="grid size-6 shrink-0 place-items-center rounded-[7px] bg-foreground text-background">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 20V9l8-5 8 5v11" /><path d="M9 20v-6h6v6" />
      </svg>
    </span>
  );
}

interface SidebarProps {
  labels: GanttLabels; workspace: string; title: string; view: GanttView;
  milestones: GanttTask[]; selectedId: string | null; counts: { updates: number; mine: number; risk: number; next: number };
  onView: (v: GanttView) => void; onMilestone: (t: GanttTask) => void;
  onSavedView: (id: string) => void; savedView: string | null;
}

export function Sidebar(p: SidebarProps) {
  const [openMs, setOpenMs] = useState(true);
  const [openSaved, setOpenSaved] = useState(true);
  const item = (active: boolean) =>
    `flex h-8 w-full items-center gap-2.5 rounded-[10px] ps-3 pe-2.5 text-[13px] leading-[18.85px] transition-colors ${
      active ? "bg-[color-mix(in_oklab,var(--accent)_11%,transparent)] font-medium text-accent" : "text-foreground hover:bg-surface-muted"}`;
  const count = "ms-auto text-xs text-[color:var(--text-muted)] tabular-nums";
  const nav: { id: GanttView; label: string; icon: ReactNode; badge?: number }[] = [
    { id: "timeline", label: p.labels.timeline, icon: <ChartGantt size={16} strokeWidth={1.5} /> },
    { id: "list", label: p.labels.list, icon: <SlidersHorizontal size={16} strokeWidth={1.5} /> },
    { id: "updates", label: p.labels.updates, icon: <History size={16} strokeWidth={1.5} />, badge: p.view === "updates" ? undefined : p.counts.updates },
  ];
  const saved = [
    { id: "mine", label: p.labels.myTasks, icon: <CircleUserRound size={16} strokeWidth={1.5} />, n: p.counts.mine },
    { id: "risk", label: p.labels.atRisk, icon: <TriangleAlert size={16} strokeWidth={1.5} />, n: p.counts.risk },
    { id: "next", label: p.labels.nextTwoWeeks, icon: <CalendarDays size={16} strokeWidth={1.5} />, n: p.counts.next },
  ];
  const sectionHead = (label: string, open: boolean, toggle: () => void, icon: ReactNode) => (
    <button type="button" onClick={toggle} aria-expanded={open}
      className="flex h-8 w-full items-center gap-2 rounded-lg ps-3 pe-1 text-xs text-[color:var(--text-secondary)] hover:bg-surface-muted">
      {icon}<span className="truncate">{label}</span>
      <ChevronDown size={14} strokeWidth={1.5} className={`transition-transform ${open ? "" : "-rotate-90 rtl:rotate-90"}`} />
    </button>
  );
  return (
    <aside aria-label={`${p.workspace} workspace`}
      className="hidden w-[248px] shrink-0 flex-col bg-[color:var(--surface-muted)] p-2 min-[900px]:flex">
      <div className="flex h-12 items-start">
        <button type="button" className="flex h-10 flex-1 items-center gap-2 rounded-[14px] ps-1.5 pe-10 text-start hover:bg-surface">
          <WorkspaceMark />
          <span className="truncate text-[13px] font-medium">{p.workspace}</span>
          <ChevronDown size={14} strokeWidth={1.5} className="text-[color:var(--text-muted)]" />
        </button>
        <button type="button" aria-label="Collapse sidebar" className="mt-1 grid size-8 place-items-center rounded-lg text-[color:var(--text-secondary)] hover:bg-surface">
          <PanelLeft size={16} strokeWidth={1.5} className="rtl:-scale-x-100" />
        </button>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <nav aria-label="Primary" className="flex flex-col gap-0.5">
          {nav.map((n) => (
            <button key={n.id} type="button" onClick={() => p.onView(n.id)} aria-current={p.view === n.id || undefined} className={item(p.view === n.id)}>
              <span className={p.view === n.id ? "text-accent" : "text-[color:var(--text-secondary)]"}>{n.icon}</span>
              {n.label}{n.badge ? <span className={count}>{n.badge}</span> : null}
            </button>
          ))}
        </nav>
        <div className="mt-4">
          {sectionHead(`${p.title} ${p.labels.milestones}`, openMs, () => setOpenMs(!openMs), <Flag size={14} strokeWidth={1.5} />)}
          {openMs && (
            <ul aria-label={`${p.title} ${p.labels.milestones}`} className="flex flex-col gap-px">
              {p.milestones.map((m) => (
                <li key={m.id}>
                  <button type="button" onClick={() => p.onMilestone(m)} aria-pressed={p.selectedId === m.id}
                    aria-label={`${m.name}, ${fmtDay(m.start)}`}
                    className={`flex h-8 w-full items-center gap-2.5 rounded-lg px-2 text-[13px] hover:bg-surface ${p.selectedId === m.id ? "bg-surface font-medium" : ""}`}>
                    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden className="shrink-0">
                      <rect x="4.2" y="4.2" width="7.6" height="7.6" rx="1.4" transform="rotate(45 8 8)" className="fill-accent" />
                    </svg>
                    <span className="min-w-0 flex-1 truncate text-start">{m.name}</span>
                    <span className="text-xs text-[color:var(--text-muted)] tabular-nums">{fmtDay(m.start)}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="mt-4">
          {sectionHead(p.labels.savedViews, openSaved, () => setOpenSaved(!openSaved), <SlidersHorizontal size={14} strokeWidth={1.5} />)}
          {openSaved && (
            <div className="flex flex-col gap-0.5">
              {saved.map((s) => (
                <button key={s.id} type="button" onClick={() => p.onSavedView(s.id)} aria-pressed={p.savedView === s.id} className={item(p.savedView === s.id)}>
                  <span className="text-[color:var(--text-secondary)]">{s.icon}</span>{s.label}
                  <span className={count}>{s.n}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
      <div className="pt-2">
        <button type="button" className="flex h-12 w-full items-center gap-2.5 rounded-[10px] ps-1.5 pe-2.5 text-start hover:bg-surface">
          <Avatar person="emma-collins" size={28} />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[13px] font-medium leading-[17.5px]">Emma Collins</span>
            <span className="block truncate text-xs leading-[17.4px] text-[color:var(--text-muted)]">emma@waypoint.studio</span>
          </span>
          <ArrowUpDown size={14} strokeWidth={1.5} className="text-[color:var(--text-muted)]" />
        </button>
      </div>
    </aside>
  );
}

interface HeaderProps {
  labels: GanttLabels; title: string; view: GanttView; meta: string;
  panelOpen: boolean; showNewTask: boolean; copied: boolean;
  onShare: () => void; onPanel: () => void; onNewTask: () => void; onMenu: () => void;
}
export function Header(p: HeaderProps) {
  const viewLabel = p.view === "timeline" ? p.labels.timeline : p.view === "list" ? p.labels.list : p.labels.updates;
  return (
    <div className="flex h-16 [@media(max-height:640px)]:h-12 items-center gap-2 px-4 max-[599px]:h-14 min-[600px]:px-8">
      <button type="button" aria-label="Open sidebar" onClick={p.onMenu}
        className="grid size-9 place-items-center rounded-[10px] hover:bg-surface-muted min-[900px]:hidden">
        <Menu size={20} strokeWidth={1.5} />
      </button>
      <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-2 text-[15px]">
        <span className="hidden truncate text-[color:var(--text-secondary)] min-[600px]:block">{p.title}</span>
        <span aria-hidden className="hidden text-[color:var(--text-muted)] min-[600px]:block rtl:-scale-x-100">›</span>
        <span className="truncate font-medium max-[599px]:text-xl max-[599px]:font-semibold">{viewLabel}</span>
        <bdi dir="ltr" className="hidden whitespace-nowrap text-[13px] text-[color:var(--text-muted)] min-[760px]:block">{p.meta}</bdi>
      </nav>
      <div className="ms-auto flex items-center gap-2">
        <button type="button" onClick={p.onShare}
          className="flex h-9 items-center gap-2 rounded-full border border-border bg-surface px-3.5 text-[13px] hover:bg-surface-muted max-[599px]:size-11 max-[599px]:justify-center max-[599px]:rounded-[14px] max-[599px]:px-0">
          <Link size={15} strokeWidth={1.5} />
          <span className="max-[599px]:hidden">{p.copied ? p.labels.copied : p.labels.share}</span>
        </button>
        {p.showNewTask && (
          <button type="button" onClick={p.onNewTask}
            className="flex h-9 items-center gap-1.5 rounded-full bg-accent px-3.5 text-[13px] font-medium text-[color:var(--accent-foreground)] hover:bg-[color:var(--accent-strong)]">
            <Plus size={15} strokeWidth={1.5} />{p.labels.newTask}
          </button>
        )}
        <button type="button" aria-label="Toggle details panel" aria-pressed={p.panelOpen} onClick={p.onPanel}
          className={`grid size-9 place-items-center rounded-[10px] hover:bg-surface-muted ${p.panelOpen ? "bg-[color-mix(in_oklab,var(--accent)_11%,transparent)] text-accent" : "text-[color:var(--text-secondary)]"}`}>
          <PanelRight size={17} strokeWidth={1.5} className="rtl:-scale-x-100" />
        </button>
      </div>
    </div>
  );
}
