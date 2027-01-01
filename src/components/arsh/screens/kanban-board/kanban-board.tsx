import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Board, type DragState } from "./board";
import { cn } from "./cn";
import { SAMPLE_COLUMNS, SAMPLE_LABELS, SAMPLE_PEOPLE, SAMPLE_PROJECTS, dateOrdinal } from "./data";
import { SAMPLE_ACTIVITY } from "./data-activity";
import { SAMPLE_CARDS } from "./data-cards";
import { Details } from "./details";
import { makeCardPointerDown } from "./drag";
import { makeKeyDownHandler } from "./keyboard";
import { Header, type KanbanFilters } from "./header";
import { DEFAULT_LABELS, type KanbanBoardLabels } from "./labels";
import { motionTokens, pickTransition } from "./motion";
import { Sidebar, type KanbanView } from "./sidebar";
import type { KanbanActivity, KanbanBoardProps, KanbanCard, KanbanGroupBy } from "./types";


import { Overlays, type GhostState as Ghost } from "./overlays";

export function KanbanBoard(props: KanbanBoardProps) {
  const L: KanbanBoardLabels = { ...DEFAULT_LABELS, ...props.uiLabels };
  const columns = props.columns ?? SAMPLE_COLUMNS;
  const people = props.people ?? SAMPLE_PEOPLE;
  const projects = props.projects ?? SAMPLE_PROJECTS;
  const labelDefs = props.labels ?? SAMPLE_LABELS;
  const currentUserId = props.currentUser ?? people[0]?.id ?? "";
  const currentUser = people.find((p) => p.id === currentUserId) ?? people[0]!;
  const workspace = props.workspace ?? "Larkspur";
  const today = props.today ?? "Nov 12";
  const cycle = props.cycle ?? { name: "Cycle 24", start: "Nov 9", end: "Nov 22" };
  const reduced = useReducedMotion();

  const [internalCards, setInternalCards] = useState<KanbanCard[]>(props.defaultCards ?? SAMPLE_CARDS);
  const cards = props.cards ?? internalCards;
  const [activity, setActivity] = useState<Record<string, KanbanActivity[]>>(props.activity ?? SAMPLE_ACTIVITY);
  const [view, setView] = useState<KanbanView>({ kind: "project", id: props.defaultProject ?? projects[0]?.id ?? "" });
  const [groupBy, setGroupBy] = useState<KanbanGroupBy>(props.defaultGroupBy ?? "status");
  const [filters, setFilters] = useState<KanbanFilters>({ query: "", priorities: new Set(), labels: new Set(), assignees: new Set() });
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [focusedId, setFocusedId] = useState<string | null>(null);
  const [liftedId, setLiftedId] = useState<string | null>(null);
  const [drag, setDrag] = useState<DragState | null>(null);
  const [ghost, setGhost] = useState<Ghost | null>(null);
  const [collapsed, setCollapsed] = useState(false);
  const [navOpen, setNavOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [composer, setComposer] = useState<{ column: string; lane: string | null } | null>(null);

  const cardRefs = useRef(new Map<string, HTMLElement>());
  const searchRef = useRef<HTMLInputElement>(null);
  const boardRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{ id: string; startX: number; startY: number; dx: number; dy: number; active: boolean; lastX: number } | null>(null);
  const suppressClick = useRef(0);
  const toastTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const doneKinds = useMemo(() => new Set(columns.filter((c) => c.kind === "done").map((c) => c.id)), [columns]);
  const isOpen = useCallback((c: KanbanCard) => !doneKinds.has(c.column), [doneKinds]);

  const viewCards = useMemo(() => cards.filter((c) =>
    view.kind === "project" ? c.project === view.id
    : view.kind === "my" ? c.assignee === currentUserId
    : view.kind === "cycle" ? c.inCycle
    : true), [cards, view, currentUserId]);

  const visibleCards = useMemo(() => viewCards.filter((c) => {
    if (filters.query && !`${c.id} ${c.title}`.toLowerCase().includes(filters.query.toLowerCase())) return false;
    if (filters.priorities.size && !filters.priorities.has(c.priority)) return false;
    if (filters.labels.size && !c.labels.some((l) => filters.labels.has(l))) return false;
    if (filters.assignees.size && !filters.assignees.has(c.assignee)) return false;
    return true;
  }), [viewCards, filters]);

  const setCards = useCallback((next: KanbanCard[]) => {
    if (!props.cards) setInternalCards(next);
    props.onCardsChange?.(next);
  }, [props]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2600);
  }, []);

  const copyLink = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      showToast(L.linkCopied);
    } catch { showToast(L.linkFailed); }
  }, [L.linkCopied, L.linkFailed, showToast]);

  const updateCard = useCallback((next: KanbanCard) =>
    setCards(cards.map((c) => (c.id === next.id ? next : c))), [cards, setCards]);

  const moveCard = useCallback((id: string, column: string, lane: string | null, index: number) => {
    const card = cards.find((c) => c.id === id);
    if (!card) return;
    const rest = cards.filter((c) => c.id !== id);
    const moved: KanbanCard = { ...card, column, assignee: lane ?? card.assignee };
    const cellList = visibleCards.filter((c) => c.id !== id && c.column === column && (lane === null || c.assignee === lane));
    const beforeId = cellList[Math.min(index, cellList.length)]?.id;
    const at = beforeId ? rest.findIndex((c) => c.id === beforeId) : rest.length;
    const next = [...rest];
    next.splice(at < 0 ? rest.length : at, 0, moved);
    setCards(next);
  }, [cards, visibleCards, setCards]);

  const onCardPointerDown = useCallback(makeCardPointerDown(
    { cards, groupBy, cardRefs, dragRef, suppressClick, setDrag, setGhost, moveCard }), [cards, groupBy, moveCard]);
  const openCard = useCallback((id: string) => {
    if (Date.now() - suppressClick.current < 250) return;
    setSelectedId(id);
    setFocusedId(id);
  }, []);

  const focusCard = useCallback((id: string) => {
    setFocusedId(id);
    cardRefs.current.get(id)?.focus({ preventScroll: false });
  }, []);

  const navigate = useCallback((next: KanbanView) => {
    setView(next);
    setSelectedId(null);
    setComposer(null);
    setNavOpen(false);
  }, []);

  const currentProject = view.kind === "project" ? projects.find((p) => p.id === view.id) : projects[0];
  const startComposer = useCallback((column: string, lane: string | null) => setComposer({ column, lane }), []);
  const newIssueDefault = useCallback(() => {
    const todo = columns.find((c) => c.kind === "unstarted") ?? columns[0]!;
    startComposer(todo.id, groupBy === "assignee" ? currentUserId : null);
  }, [columns, groupBy, currentUserId, startComposer]);

  const createIssue = useCallback((title: string) => {
    if (!composer || !currentProject) return;
    const nums = cards.filter((c) => c.project === currentProject.id)
      .map((c) => Number(c.id.split("-")[1]) || 0);
    const id = `${currentProject.key}-${Math.max(0, ...nums) + 1}`;
    const card: KanbanCard = {
      id, title, column: composer.column, priority: "none",
      assignee: composer.lane ?? currentUserId, labels: [], estimate: 0,
      project: currentProject.id, inCycle: view.kind === "cycle",
    };
    setCards([...cards, card]);
    setActivity((a) => ({ ...a, [id]: [{ id: `${id}-a1`, kind: "event", actor: currentUserId, text: "created the issue", when: today }] }));
    setComposer(null);
    setSelectedId(id);
  }, [composer, currentProject, cards, currentUserId, view.kind, setCards, today]);

  const selectedIndex = visibleCards.findIndex((c) => c.id === selectedId);
  const selectedCard = selectedIndex >= 0 ? visibleCards[selectedIndex] : undefined;
  const stepDetails = useCallback((dir: number) => {
    if (!visibleCards.length) return;
    const next = visibleCards[(selectedIndex + dir + visibleCards.length) % visibleCards.length]!;
    setSelectedId(next.id);
    setFocusedId(next.id);
  }, [visibleCards, selectedIndex]);

  const onKeyDown = makeKeyDownHandler({
    visibleCards, columns, people, groupBy, focusedId, liftedId, selectedId,
    shortcutsOpen, navOpen, focusCard, moveCard, openCard, setLiftedId, setSelectedId,
    setShortcutsOpen, setNavOpen, stepDetails, newIssueDefault, searchRef,
  });

  useEffect(() => {
    if (selectedId && !visibleCards.some((c) => c.id === selectedId)) setSelectedId(null);
  }, [visibleCards, selectedId]);

  const openCounts = Object.fromEntries(projects.map((pr) => [pr.id, cards.filter((c) => c.project === pr.id && isOpen(c)).length]));
  const cycleCards = cards.filter((c) => c.inCycle);
  const cycleDone = cycleCards.filter((c) => !isOpen(c)).reduce((s, c) => s + (c.estimate ?? 0), 0);
  const cycleTotal = cycleCards.reduce((s, c) => s + (c.estimate ?? 0), 0);
  const priorityCounts = Object.fromEntries(["urgent", "high", "medium", "low", "none"].map((pr) => [pr, viewCards.filter((c) => c.priority === pr).length]));
  const assigneeCounts = Object.fromEntries(people.map((person) => [person.id, viewCards.filter((c) => c.assignee === person.id).length]));
  const trail = view.kind === "project" ? [L.projects, currentProject?.name ?? ""]
    : view.kind === "my" ? [L.myIssues] : view.kind === "cycle" ? [cycle.name] : [L.allIssues];
  const dragCard = drag ? cards.find((c) => c.id === drag.id) : undefined;

  const sidebarProps = {
    workspace, labels: L, view, projects, openCounts,
    myCount: cards.filter((c) => c.assignee === currentUserId && isOpen(c)).length,
    cycleCount: cycleCards.filter(isOpen).length,
    cycleName: cycle.name,
    cycleDaysLeft: Math.max(0, dateOrdinal(cycle.end) - dateOrdinal(today)),
    cycleDone, cycleTotal,
    cycleDay: dateOrdinal(today) - dateOrdinal(cycle.start) + 1,
    cycleLength: dateOrdinal(cycle.end) - dateOrdinal(cycle.start) + 1,
    user: currentUser, onNavigate: navigate, onNewIssue: newIssueDefault,
  };

  return (
    <div onKeyDown={onKeyDown}
      className={cn("flex h-full min-h-0 w-full bg-[color-mix(in_oklab,var(--foreground)_1.6%,var(--background))] font-sans text-[13px] leading-[18.2px] tracking-[-0.13px] text-foreground", props.className)}>
      <div className="hidden shrink-0 min-[900px]:block">
        <Sidebar {...sidebarProps} collapsed={collapsed} onToggleCollapse={() => setCollapsed((v) => !v)} />
      </div>

      <main className="relative m-0 flex min-w-0 flex-1 flex-col overflow-hidden bg-surface min-[900px]:my-2 min-[900px]:me-2 min-[900px]:rounded-[12px] min-[900px]:border min-[900px]:border-border min-[900px]:shadow-resting">
        <Header labels={L} workspace={workspace} trail={trail} title={trail[trail.length - 1] ?? workspace}
          issueCount={viewCards.length} pointCount={viewCards.reduce((s, c) => s + (c.estimate ?? 0), 0)}
          people={people} currentUser={currentUserId} labelDefs={labelDefs}
          filters={filters} onFilters={setFilters}
          priorityCounts={priorityCounts} assigneeCounts={assigneeCounts}
          groupBy={groupBy} onGroupBy={setGroupBy}
          onShare={copyLink} onNewIssue={newIssueDefault} onOpenNav={() => setNavOpen(true)}
          searchRef={searchRef} />
        <Board labels={L} columns={columns} cards={visibleCards} people={people} projects={projects}
          labelDefs={labelDefs} groupBy={groupBy} showProject={view.kind !== "project"} today={today}
          selectedId={selectedId} liftedId={liftedId} drag={drag} focusedId={focusedId}
          composer={composer} composerProject={currentProject?.name ?? ""}
          onOpen={openCard} onPointerDown={onCardPointerDown}
          onFocusCard={setFocusedId}
          registerRef={(id, el) => { if (el) cardRefs.current.set(id, el); else cardRefs.current.delete(id); }}
          onNewIssue={startComposer} onCreate={createIssue} onCancelComposer={() => setComposer(null)}
          boardRef={boardRef} />

        <AnimatePresence>
          {selectedCard ? (
            <motion.aside key="details"
              initial={reduced ? { opacity: 0 } : { x: 24, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }} exit={reduced ? { opacity: 0 } : { x: 24, opacity: 0 }}
              transition={pickTransition(reduced, motionTokens.spring.snappy)}
              className="absolute inset-x-0 top-[104px] bottom-0 z-30 overflow-hidden border-t border-border bg-surface shadow-floating min-[900px]:inset-x-auto min-[900px]:end-[9px] min-[900px]:top-[110px] min-[900px]:bottom-[7px] min-[900px]:w-[420px] min-[900px]:rounded-[16px] min-[900px]:border">
              <Details labels={L} card={selectedCard} columns={columns} people={people}
                project={projects.find((pr) => pr.id === selectedCard.project)} labelDefs={labelDefs}
                activity={activity[selectedCard.id] ?? []}
                index={selectedIndex} total={visibleCards.length} today={today} cycle={cycle}
                currentUser={currentUser}
                onClose={() => setSelectedId(null)} onPrev={() => stepDetails(-1)} onNext={() => stepDetails(1)}
                onCopyLink={copyLink} onUpdate={updateCard}
                onComment={(text) => {
                  setActivity((a) => ({ ...a, [selectedCard.id]: [...(a[selectedCard.id] ?? []),
                    { id: `${selectedCard.id}-c${Date.now()}`, kind: "comment", actor: currentUserId, text, when: "Yesterday" }] }));
                  updateCard({ ...selectedCard, comments: (selectedCard.comments ?? 0) + 1 });
                }} />
            </motion.aside>
          ) : null}
        </AnimatePresence>
      </main>

      <Overlays labels={L} navOpen={navOpen} onCloseNav={() => setNavOpen(false)}
        sidebarProps={sidebarProps} shortcutsOpen={shortcutsOpen}
        onCloseShortcuts={() => setShortcutsOpen(false)}
        dragCard={dragCard} ghost={ghost} people={people} projects={projects}
        labelDefs={labelDefs} today={today} showProject={view.kind !== "project"} toast={toast} />
    </div>
  );
}
