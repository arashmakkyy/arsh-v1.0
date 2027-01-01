import { useEffect, useRef, useState } from "react";
import { CardView } from "./card";
import { cn } from "./cn";
import type { KanbanBoardLabels } from "./labels";
import type { KanbanCard, KanbanColumn, KanbanGroupBy, KanbanLabel, KanbanPerson, KanbanProject } from "./types";
import { CountRoll, Glyph, Orb, StatusMark } from "./ui";

export interface DragState { id: string; column: string; lane: string | null; index: number }

interface BoardProps {
  labels: KanbanBoardLabels;
  columns: KanbanColumn[];
  cards: KanbanCard[];
  people: KanbanPerson[];
  projects: KanbanProject[];
  labelDefs: KanbanLabel[];
  groupBy: KanbanGroupBy;
  showProject: boolean;
  today: string;
  selectedId: string | null;
  liftedId: string | null;
  drag: DragState | null;
  focusedId: string | null;
  composer: { column: string; lane: string | null } | null;
  composerProject: string;
  onOpen: (id: string) => void;
  onPointerDown: (e: React.PointerEvent, id: string) => void;
  onFocusCard: (id: string) => void;
  registerRef: (id: string, el: HTMLElement | null) => void;
  onNewIssue: (column: string, lane: string | null) => void;
  onCreate: (title: string) => void;
  onCancelComposer: () => void;
  boardRef: React.RefObject<HTMLDivElement | null>;
}

export function Board(p: BoardProps) {
  const L = p.labels;
  const personOf = (id: string) => p.people.find((x) => x.id === id);
  const lanes: Array<string | null> = p.groupBy === "assignee"
    ? p.people.filter((person) => p.cards.some((c) => c.assignee === person.id)).map((person) => person.id)
    : [null];

  const cellCards = (column: string, lane: string | null) =>
    p.cards.filter((c) => c.column === column && (lane === null || c.assignee === lane));

  const renderCard = (card: KanbanCard) => (
    <CardView key={card.id} card={card} person={personOf(card.assignee)}
      project={p.projects.find((pr) => pr.id === card.project)} showProject={p.showProject}
      labelDefs={p.labelDefs} today={p.today} selected={p.selectedId === card.id}
      lifted={p.liftedId === card.id} dragging={p.drag?.id === card.id}
      onOpen={p.onOpen} onPointerDown={p.onPointerDown} onFocusCard={p.onFocusCard}
      tabIndex={p.focusedId === card.id || (p.focusedId === null && card.id === p.cards[0]?.id) ? 0 : -1}
      registerRef={p.registerRef} />
  );

  const composerEl = p.composer ? (
    <Composer key="composer" labels={L} projectName={p.composerProject}
      onCreate={p.onCreate} onCancel={p.onCancelComposer} />
  ) : null;

  const cell = (column: KanbanColumn, lane: string | null, over: boolean) => {
    const list = cellCards(column.id, lane);
    const showComposer = p.composer?.column === column.id && p.composer?.lane === lane;
    const items: React.ReactNode[] = [];
    list.forEach((card, i) => {
      if (p.drag && p.drag.column === column.id && p.drag.lane === lane && p.drag.index === i && p.drag.id !== card.id) {
        items.push(<div key="slot" aria-hidden="true" className="h-[76px] w-full shrink-0 rounded-[10px] border border-dashed border-border-strong bg-[color-mix(in_oklab,var(--foreground)_3%,transparent)]" />);
      }
      items.push(renderCard(card));
    });
    if (p.drag && p.drag.column === column.id && p.drag.lane === lane && p.drag.index >= list.length) {
      items.push(<div key="slot-end" aria-hidden="true" className="h-[76px] w-full shrink-0 rounded-[10px] border border-dashed border-border-strong bg-[color-mix(in_oklab,var(--foreground)_3%,transparent)]" />);
    }
    return (
      <div data-cell={`${column.id}|${lane ?? ""}`}
        className={cn("flex min-h-[120px] flex-col gap-2 rounded-[12px] p-[7px]",
          p.groupBy === "status" ? "min-h-0 flex-1 overflow-y-auto" : "min-h-[128px] flex-1 [&>article]:flex-1",
          over ? "bg-[color-mix(in_oklab,var(--tone-amber)_9%,var(--surface))]" : "bg-[color-mix(in_oklab,var(--foreground)_3%,var(--surface))]")}>
        {items}
        {showComposer ? composerEl : p.groupBy === "assignee" ? null : (
          <button type="button" onClick={() => p.onNewIssue(column.id, lane)}
            className="flex h-8 w-full shrink-0 items-center gap-2 rounded-[10px] px-3 text-start text-[13px] leading-[18px] text-secondary transition-colors hover:bg-[color-mix(in_oklab,var(--foreground)_4%,transparent)] hover:text-foreground">
            <Glyph name="plus" size={16} className="text-secondary" />
            <bdi>{L.newIssue}</bdi>
          </button>
        )}
      </div>
    );
  };

  const columnHead = (column: KanbanColumn) => {
    const count = p.cards.filter((c) => c.column === column.id).length;
    const over = column.limit !== undefined && count > column.limit;
    return (
      <div className="flex h-8 shrink-0 items-center gap-1.5 ps-2.5 pe-0">
        <StatusMark kind={column.kind} size={14} />
        <span className="text-[13px] leading-[18px] font-medium whitespace-nowrap text-foreground"><bdi>{column.name}</bdi></span>
        <span dir="ltr" className={cn("flex items-center text-[13px] leading-[18px]", over ? "text-tone-amber" : "text-muted")}>
          <CountRoll value={count} />
          {column.limit !== undefined ? <span className="tabular-nums"><bdi dir="ltr">/{column.limit}</bdi></span> : null}
        </span>
        {over ? (
          <span className="rounded-full bg-[color-mix(in_oklab,var(--tone-amber)_14%,var(--surface))] px-2 py-0.5 text-[11px] leading-[14px] font-medium whitespace-nowrap text-tone-amber">
            <bdi>{L.overLimit}</bdi>
          </span>
        ) : null}
        <button type="button" aria-label={`${L.newIssue} · ${column.name}`}
          onClick={() => p.onNewIssue(column.id, p.groupBy === "assignee" ? lanes[0] ?? null : null)}
          className="ms-auto grid size-8 shrink-0 place-items-center rounded-[10px] text-secondary transition-colors hover:bg-surface-muted hover:text-foreground">
          <Glyph name="plus" size={16} />
        </button>
      </div>
    );
  };

  if (p.groupBy === "status") {
    return (
      <div ref={p.boardRef} className="min-h-0 flex-1 overflow-x-auto overflow-y-hidden min-[600px]:ltr:[mask-image:linear-gradient(to_right,black_calc(100%-48px),transparent)]">
        <div className="flex h-full min-w-min gap-3 px-5 pt-3.5 pb-4 max-[899px]:snap-x max-[899px]:snap-mandatory max-[899px]:px-5 min-[600px]:pt-[26px]">
          {p.columns.map((column) => {
            const count = p.cards.filter((c) => c.column === column.id).length;
            const over = column.limit !== undefined && count > column.limit;
            return (
              <section key={column.id} aria-label={column.name}
                className="flex w-[264px] shrink-0 flex-col gap-[18px] max-[599px]:w-[calc(100vw-52px)] max-[599px]:snap-start min-[600px]:gap-[10px]">
                {columnHead(column)}
                {cell(column, null, over)}
              </section>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div ref={p.boardRef} className="min-h-0 flex-1 overflow-auto min-[600px]:ltr:[mask-image:linear-gradient(to_right,black_calc(100%-48px),transparent)]">
      <div className="min-w-min px-5 pt-3.5 pb-4 max-[899px]:px-5 min-[600px]:pt-[26px]">
        <div className="flex gap-3">
          {p.columns.map((column) => (
            <div key={column.id} className="w-[264px] shrink-0 max-[599px]:w-[calc(100vw-52px)]">{columnHead(column)}</div>
          ))}
        </div>
        {lanes.map((lane) => {
          const person = lane ? personOf(lane) : undefined;
          const laneCount = p.cards.filter((c) => c.assignee === lane).length;
          return (
            <section key={lane ?? "all"} aria-label={person?.name} className="mt-5 first-of-type:mt-3">
              <div className="flex h-8 items-center gap-2 ps-2.5">
                {person ? <Orb name={person.name} size={20} /> : null}
                <span className="text-[13px] leading-[18px] font-medium text-foreground"><bdi>{person?.name}</bdi></span>
                <span className="text-[13px] leading-[18px] text-muted tabular-nums"><bdi dir="ltr">{laneCount}</bdi></span>
              </div>
              <div className="flex items-stretch gap-3">
                {p.columns.map((column) => {
                  const count = p.cards.filter((c) => c.column === column.id).length;
                  const over = column.limit !== undefined && count > column.limit;
                  return (
                    <div key={column.id} className="flex w-[264px] shrink-0 flex-col max-[599px]:w-[calc(100vw-52px)]">
                      {cell(column, lane, over)}
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}

function Composer({ labels: L, projectName, onCreate, onCancel }: {
  labels: KanbanBoardLabels; projectName: string;
  onCreate: (title: string) => void; onCancel: () => void;
}) {
  const [title, setTitle] = useState("");
  const ref = useRef<HTMLTextAreaElement>(null);
  useEffect(() => { ref.current?.focus(); }, []);
  return (
    <div className="shrink-0">
      <div className="rounded-[10px] border border-border bg-surface px-3 py-2.5 shadow-[0_1px_2px_oklch(0%_0_0/0.04)]">
        <textarea ref={ref} value={title} rows={2} placeholder={L.issueTitle} aria-label={L.issueTitle}
          onChange={(e) => setTitle(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey && title.trim()) { e.preventDefault(); onCreate(title.trim()); }
            if (e.key === "Escape") onCancel();
          }}
          className="w-full resize-none bg-transparent text-[13px] leading-[18px] text-foreground outline-none placeholder:text-muted" />
      </div>
      <div className="mt-2 flex items-center gap-2 px-1">
        <span className="min-w-0 flex-1 truncate text-[12px] leading-4 text-muted"><bdi>{projectName}</bdi></span>
        <button type="button" onClick={onCancel}
          className="h-8 rounded-[10px] px-3 text-[13px] leading-[18px] text-secondary transition-colors hover:bg-surface-muted hover:text-foreground">
          <bdi>{L.cancel}</bdi>
        </button>
        <button type="button" disabled={!title.trim()} onClick={() => onCreate(title.trim())}
          className="h-8 rounded-[10px] bg-foreground px-3.5 text-[13px] leading-[18px] text-background transition-opacity disabled:bg-[color-mix(in_oklab,var(--foreground)_45%,var(--surface))] disabled:text-background">
          <bdi>{L.create}</bdi>
        </button>
      </div>
    </div>
  );
}
