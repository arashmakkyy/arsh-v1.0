import { motion, useReducedMotion } from "motion/react";
import { cn } from "./cn";
import type { KanbanBoardLabels } from "./labels";
import { motionTokens, pickTransition } from "./motion";
import type { KanbanGroupBy, KanbanLabel, KanbanPerson, KanbanPriority } from "./types";
import { Glyph, Kbd, Menu, MenuRow, Orb, PriorityMark, ToneGlyph } from "./ui";

export interface KanbanFilters { query: string; priorities: Set<KanbanPriority>; labels: Set<string>; assignees: Set<string> }

interface HeaderProps {
  labels: KanbanBoardLabels;
  workspace: string;
  trail: string[];
  title: string;
  issueCount: number;
  pointCount: number;
  people: KanbanPerson[];
  currentUser: string;
  labelDefs: KanbanLabel[];
  filters: KanbanFilters;
  onFilters: (f: KanbanFilters) => void;
  priorityCounts: Record<string, number>;
  assigneeCounts: Record<string, number>;
  groupBy: KanbanGroupBy;
  onGroupBy: (g: KanbanGroupBy) => void;
  onShare: () => void;
  onNewIssue: () => void;
  onOpenNav: () => void;
  searchRef: React.RefObject<HTMLInputElement | null>;
}

const PRIORITIES: KanbanPriority[] = ["urgent", "high", "medium", "low", "none"];
const pillCls = "inline-flex h-8 shrink-0 items-center gap-1.5 rounded-[12px] border border-border bg-surface px-3 max-[899px]:px-3.5 max-[359px]:px-4 text-[13px] leading-[18px] text-foreground transition-colors hover:bg-surface-muted active:scale-[0.98]";

export function Header(p: HeaderProps) {
  const L = p.labels;
  const reduced = useReducedMotion();
  const toggle = <T,>(set: Set<T>, v: T) => { const n = new Set(set); if (n.has(v)) n.delete(v); else n.add(v); return n; };
  const countSlot = (n: number, icon: React.ReactNode) => (
    <span className="relative grid size-4 shrink-0 place-items-center overflow-hidden">
      <motion.span key={n > 0 ? "count" : "icon"} initial={reduced ? false : { y: 8, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
        transition={pickTransition(reduced, motionTokens.spring.snappy)} className="grid place-items-center text-[12px] font-medium tabular-nums">
        {n > 0 ? n : icon}
      </motion.span>
    </span>
  );

  const filterPills = (
    <>
      <Menu width={220} trigger={
        <button type="button" className={pillCls} aria-label={L.priority}>
          {countSlot(p.filters.priorities.size, <PriorityMark priority="high" size={14} />)}
          <bdi>{L.priority}</bdi>
        </button>
      }>
        {PRIORITIES.map((pr) => (
          <MenuRow key={pr} checkbox checked={p.filters.priorities.has(pr)}
            onSelect={() => p.onFilters({ ...p.filters, priorities: toggle(p.filters.priorities, pr) })}>
            <PriorityMark priority={pr} size={14} />
            <span className="flex-1"><bdi>{L.priorities[pr]}</bdi></span>
            <span className="text-muted tabular-nums"><bdi dir="ltr">{p.priorityCounts[pr] ?? 0}</bdi></span>
          </MenuRow>
        ))}
      </Menu>
      <Menu width={208} trigger={
        <button type="button" className={pillCls} aria-label={L.labels}>
          {countSlot(p.filters.labels.size, <Glyph name="tag" size={16} />)}
          <bdi>{L.labels}</bdi>
        </button>
      }>
        {p.labelDefs.map((lb) => (
          <MenuRow key={lb.id} checkbox checked={p.filters.labels.has(lb.id)}
            onSelect={() => p.onFilters({ ...p.filters, labels: toggle(p.filters.labels, lb.id) })}>
            <ToneGlyph icon={lb.icon} tone={lb.tone} size={14} />
            <span className="flex-1"><bdi>{lb.name}</bdi></span>
          </MenuRow>
        ))}
      </Menu>
      <Menu width={232} trigger={
        <button type="button" className={pillCls} aria-label={L.assignee}>
          {countSlot(p.filters.assignees.size, <Glyph name="userCircle" size={16} />)}
          <bdi>{L.assignee}</bdi>
        </button>
      }>
        {p.people.map((person) => (
          <MenuRow key={person.id} checkbox checked={p.filters.assignees.has(person.id)}
            onSelect={() => p.onFilters({ ...p.filters, assignees: toggle(p.filters.assignees, person.id) })}>
            <Orb name={person.name} size={18} />
            <span className="min-w-0 flex-1 truncate">
              <bdi>{person.name}{person.id === p.currentUser ? ` (${L.you})` : ""}</bdi>
            </span>
            <span className="text-muted tabular-nums"><bdi dir="ltr">{p.assigneeCounts[person.id] ?? 0}</bdi></span>
          </MenuRow>
        ))}
      </Menu>
    </>
  );

  const segmented = (
    <div role="group" aria-label={L.status} className="flex h-[30px] shrink-0 items-center gap-0.5 rounded-[9px] bg-[color-mix(in_oklab,var(--foreground)_4.5%,transparent)] p-0.5">
      {(["status", "assignee"] as KanbanGroupBy[]).map((g) => (
        <button key={g} type="button" aria-pressed={p.groupBy === g} onClick={() => p.onGroupBy(g)}
          className={cn("relative h-[26px] rounded-[7px] px-[9px] text-[13px] leading-[18px] transition-colors",
            p.groupBy === g ? "text-foreground" : "text-muted hover:text-foreground")}>
          {p.groupBy === g ? (
            <motion.span layoutId="kanban-group-pill" transition={pickTransition(reduced, motionTokens.spring.snappy)}
              className="absolute inset-0 rounded-[7px] bg-surface shadow-[0_1px_2px_oklch(0%_0_0/0.08)]" />
          ) : null}
          <span className="relative"><bdi>{g === "status" ? L.status : L.assignee}</bdi></span>
        </button>
      ))}
    </div>
  );

  const search = (
    <div className="flex h-[34px] min-w-0 flex-1 items-center gap-2 rounded-[8px] border border-border bg-surface ps-2.5 pe-1 min-[900px]:w-[232px] min-[900px]:flex-none">
      <Glyph name="search" size={16} className="text-muted" />
      <input ref={p.searchRef} value={p.filters.query} placeholder={L.filter}
        aria-label={L.filter}
        onChange={(e) => p.onFilters({ ...p.filters, query: e.target.value })}
        className="min-w-0 flex-1 bg-transparent text-[13px] leading-[18px] text-foreground outline-none placeholder:text-muted max-[899px]:text-[15px] max-[359px]:w-[80px] max-[359px]:flex-none" />
      {p.filters.query ? (
        <button type="button" aria-label={L.clearSearch} onClick={() => p.onFilters({ ...p.filters, query: "" })}
          className="grid size-8 shrink-0 place-items-center rounded-[10px] text-secondary transition-colors hover:bg-surface-muted hover:text-foreground">
          <Glyph name="x" size={16} />
        </button>
      ) : <Kbd className="me-1 hidden min-[900px]:inline-grid">/</Kbd>}
    </div>
  );

  return (
    <header className="shrink-0">
      {/* Mobile bar */}
      <div className="flex h-[52px] items-center gap-2 px-3 min-[900px]:hidden">
        <button type="button" aria-label={L.openNavigation} onClick={p.onOpenNav}
          className="grid h-8 w-6 shrink-0 place-items-center rounded-[10px] text-secondary transition-colors hover:bg-surface-muted hover:text-foreground">
          <Glyph name="menu" size={16} />
        </button>
        <span className="min-w-0 flex-1 truncate text-[15px] leading-5 font-medium text-foreground"><bdi>{p.title}</bdi></span>
        <button type="button" aria-label={L.share} onClick={p.onShare}
          className="grid size-9 shrink-0 place-items-center rounded-full border border-border bg-surface text-foreground transition-transform active:scale-95">
          <Glyph name="link" size={16} />
        </button>
        <button type="button" aria-label={L.newIssue} onClick={p.onNewIssue}
          className="grid size-9 shrink-0 place-items-center rounded-full bg-foreground text-background transition-transform active:scale-95">
          <Glyph name="plus" size={16} />
        </button>
      </div>

      {/* Desktop trail */}
      <div className="hidden min-w-[1314px] items-center px-5 pt-[11px] min-[900px]:flex">
        <nav aria-label={p.workspace} className="flex min-w-0 items-center">
          {[p.workspace, ...p.trail].map((crumb, i, arr) => (
            <span key={i} className="flex items-center">
              {i > 0 ? <Glyph name="chevRight" size={14} className="mx-0.5 text-muted rtl:-scale-x-100" /> : null}
              <button type="button" className={cn("h-8 rounded-[12px] px-3 text-[13px] leading-[18px] transition-colors hover:bg-surface-muted",
                i === arr.length - 1 ? "font-medium text-foreground" : "text-secondary")}>
                <bdi>{crumb}</bdi>
              </button>
            </span>
          ))}
          <span className="ms-1 flex items-center" aria-hidden="true">
            {p.people.slice(0, 4).map((person, i) => (
              <Orb key={person.id} name={person.name} size={20} className={cn("ring-2 ring-surface", i > 0 && "-ms-1.5")} />
            ))}
          </span>
          <span className="ms-2 text-[13px] leading-[18px] whitespace-nowrap text-muted">
            <bdi dir="ltr">{p.issueCount} {L.issues} · {p.pointCount} {L.points}</bdi>
          </span>
        </nav>
        <span className="ms-auto flex items-center gap-2">
          <button type="button" onClick={p.onShare} className={pillCls}>
            <Glyph name="link" size={16} /><bdi>{L.share}</bdi>
          </button>
          <button type="button" onClick={p.onNewIssue}
            className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-[12px] border border-foreground bg-foreground px-3 text-[13px] leading-[18px] text-background transition-transform active:scale-[0.98]">
            <Glyph name="plus" size={16} /><bdi>{L.newIssue}</bdi>
          </button>
        </span>
      </div>

      {/* Filter row */}
      <div className="flex flex-wrap items-center gap-2 overflow-hidden px-5 pb-2 min-[900px]:pt-3 min-[900px]:pb-0">
        {search}
        <span className="order-3 flex items-center gap-2  min-[900px]:order-none">{filterPills}</span>
        <span className="ms-auto">{segmented}</span>
      </div>
    </header>
  );
}
