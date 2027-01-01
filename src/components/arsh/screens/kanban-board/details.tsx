import { useRef } from "react";
import { cn } from "./cn";
import { addDays, dateOrdinal } from "./data";
import type { KanbanBoardLabels } from "./labels";
import type { KanbanActivity, KanbanCard, KanbanColumn, KanbanCycle, KanbanLabel, KanbanPerson, KanbanPriority, KanbanProject } from "./types";
import { DetailsSections } from "./details-sections";
import { Glyph, LabelBadge, Menu, MenuRow, Orb, PriorityMark, StatusMark, ToneGlyph } from "./ui";

interface DetailsProps {
  labels: KanbanBoardLabels;
  card: KanbanCard;
  columns: KanbanColumn[];
  people: KanbanPerson[];
  project?: KanbanProject;
  labelDefs: KanbanLabel[];
  activity: KanbanActivity[];
  index: number;
  total: number;
  today: string;
  cycle: KanbanCycle;
  currentUser: KanbanPerson;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  onCopyLink: () => void;
  onUpdate: (card: KanbanCard) => void;
  onComment: (text: string) => void;
}

const PRIORITIES: KanbanPriority[] = ["urgent", "high", "medium", "low", "none"];
const ESTIMATES = [1, 2, 3, 5, 8];

export function Details(p: DetailsProps) {
  const L = p.labels;
  const c = p.card;
  const titleRef = useRef<HTMLTextAreaElement>(null);
  const personOf = (id: string) => p.people.find((x) => x.id === id);
  const assignee = personOf(c.assignee);
  const column = p.columns.find((col) => col.id === c.column);
  const dueDelta = c.due ? dateOrdinal(c.due) - dateOrdinal(p.today) : 99;
  const dueNote = !c.due ? null : dueDelta < 0 ? L.overdue : dueDelta <= 1 ? L.dueSoon : null;
  const dueCls = dueDelta < 0 ? "text-tone-rose" : dueDelta <= 1 ? "text-tone-amber" : "text-foreground";
  const dueOptions = [p.today, addDays(p.today, 1), addDays(p.today, 2), addDays(p.today, 7), p.cycle.end];

  const propRow = (label: string, value: React.ReactNode) => (
    <div className="flex min-h-[30px] items-center">
      <span className="w-[92px] shrink-0 text-[13px] leading-[18px] text-muted max-[599px]:w-[76px]"><bdi>{label}</bdi></span>
      <span className="min-w-0 flex-1">{value}</span>
    </div>
  );
  const valueBtn = "inline-flex min-h-[30px] max-w-full items-center gap-1.5 rounded-[8px] px-2 py-1 text-start text-[13px] leading-[18px] text-foreground transition-colors hover:bg-surface-muted";
  const iconBtn = (label: string, icon: string, onClick: () => void) => (
    <button type="button" aria-label={label} onClick={onClick}
      className="grid size-8 shrink-0 place-items-center rounded-[10px] text-secondary transition-colors hover:bg-surface-muted hover:text-foreground">
      <Glyph name={icon} size={16} />
    </button>
  );

  return (
    <div className="flex h-full min-h-0 flex-col" role="dialog" aria-label={`${c.id} ${c.title}`}>
      <div className="flex h-11 shrink-0 items-center gap-1.5 border-b border-border px-4">
        {p.project ? <ToneGlyph icon={p.project.icon} tone={p.project.tone} size={16} /> : null}
        <span className="min-w-0 truncate text-[13px] leading-[18px] text-secondary">
          <bdi>{p.project?.name}</bdi> <span className="text-muted">/</span> <bdi dir="ltr">{c.id}</bdi>
        </span>
        <span className="ms-auto text-[13px] leading-[18px] whitespace-nowrap text-muted tabular-nums">
          <bdi dir="ltr">{p.index + 1} {L.of} {p.total}</bdi>
        </span>
        {iconBtn(L.previousIssue, "chevUp", p.onPrev)}
        {iconBtn(L.nextIssue, "chevDown", p.onNext)}
        {iconBtn(L.copyIssueLink, "link", p.onCopyLink)}
        {iconBtn(L.closeDetails, "x", p.onClose)}
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-5 pt-[21px] pb-4">
        <textarea ref={titleRef} value={c.title} rows={1} aria-label={L.issueTitle}
          onChange={(e) => p.onUpdate({ ...c, title: e.target.value })}
          className="w-full resize-none bg-transparent text-[18px] leading-[24px] font-medium tracking-[-0.01em] text-foreground outline-none [field-sizing:content]" />
        <textarea value={c.description ?? ""} rows={c.description ? 3 : 1} placeholder={L.addDescription} aria-label={L.addDescription}
          onChange={(e) => p.onUpdate({ ...c, description: e.target.value || undefined })}
          className="mt-[6px] w-full resize-none bg-transparent text-[13px] leading-[20px] text-secondary outline-none placeholder:text-muted" />

        <div className="mt-[14px] flex flex-col gap-[5px] border-t border-border pt-[10px]">
          {propRow(L.status, (
            <Menu width={200} trigger={
              <button type="button" className={valueBtn}>
                <StatusMark kind={column?.kind} size={14} /><bdi>{column?.name}</bdi>
              </button>
            }>
              {p.columns.map((col) => (
                <MenuRow key={col.id} checked={col.id === c.column} onSelect={() => p.onUpdate({ ...c, column: col.id })}>
                  <StatusMark kind={col.kind} size={14} /><span className="flex-1"><bdi>{col.name}</bdi></span>
                </MenuRow>
              ))}
            </Menu>
          ))}
          {propRow(L.priority, (
            <Menu width={200} trigger={
              <button type="button" className={valueBtn}>
                <PriorityMark priority={c.priority} size={14} /><bdi>{L.priorities[c.priority]}</bdi>
              </button>
            }>
              {PRIORITIES.map((pr) => (
                <MenuRow key={pr} checked={pr === c.priority} onSelect={() => p.onUpdate({ ...c, priority: pr })}>
                  <PriorityMark priority={pr} size={14} /><span className="flex-1"><bdi>{L.priorities[pr]}</bdi></span>
                </MenuRow>
              ))}
            </Menu>
          ))}
          {propRow(L.assignee, (
            <Menu width={224} trigger={
              <button type="button" className={valueBtn}>
                {assignee ? <Orb name={assignee.name} size={18} /> : null}<bdi>{assignee?.name}</bdi>
              </button>
            }>
              {p.people.map((person) => (
                <MenuRow key={person.id} checked={person.id === c.assignee} onSelect={() => p.onUpdate({ ...c, assignee: person.id })}>
                  <Orb name={person.name} size={18} /><span className="min-w-0 flex-1 truncate"><bdi>{person.name}</bdi></span>
                </MenuRow>
              ))}
            </Menu>
          ))}
          {propRow(L.labels, (
            <Menu width={208} trigger={
              <button type="button" className={cn(valueBtn, "flex-wrap gap-1.5")}>
                {c.labels.length ? c.labels.map((id) => {
                  const lb = p.labelDefs.find((l) => l.id === id);
                  return lb ? <LabelBadge key={id} label={lb} /> : null;
                }) : <span className="text-muted"><bdi>{L.labels}</bdi></span>}
              </button>
            }>
              {p.labelDefs.map((lb) => (
                <MenuRow key={lb.id} checkbox checked={c.labels.includes(lb.id)}
                  onSelect={() => p.onUpdate({ ...c, labels: c.labels.includes(lb.id) ? c.labels.filter((x) => x !== lb.id) : [...c.labels, lb.id] })}>
                  <ToneGlyph icon={lb.icon} tone={lb.tone} size={14} /><span className="flex-1"><bdi>{lb.name}</bdi></span>
                </MenuRow>
              ))}
            </Menu>
          ))}
          {propRow(L.estimate, (
            <Menu width={180} trigger={
              <button type="button" className={valueBtn}>
                <bdi dir="ltr">{c.estimate ?? 0} {c.estimate === 1 ? L.point : L.points}</bdi>
              </button>
            }>
              {ESTIMATES.map((n) => (
                <MenuRow key={n} checked={n === c.estimate} onSelect={() => p.onUpdate({ ...c, estimate: n })}>
                  <span className="flex-1"><bdi dir="ltr">{n} {n === 1 ? L.point : L.points}</bdi></span>
                </MenuRow>
              ))}
            </Menu>
          ))}
          {propRow(L.dueDate, (
            <Menu width={220} trigger={
              <button type="button" className={valueBtn}>
                <Glyph name="calendar" size={14} className={c.due ? dueCls : "text-muted"} />
                {c.due
                  ? <span className={dueCls}><bdi dir="ltr">{c.due}{dueNote ? ` · ${dueNote}` : ""}</bdi></span>
                  : <span className="text-muted"><bdi>{L.noDueDate}</bdi></span>}
              </button>
            }>
              {dueOptions.map((d, i) => (
                <MenuRow key={d + i} checked={d === c.due} onSelect={() => p.onUpdate({ ...c, due: d })}>
                  <Glyph name="calendar" size={14} className="text-secondary" />
                  <span className="flex-1 tabular-nums"><bdi dir="ltr">{d}</bdi></span>
                  <span className="text-muted">
                    <bdi>{i === 0 ? "Today" : i === 1 ? "Tomorrow" : i === dueOptions.length - 1 ? `${L.cycle} ends` : ""}</bdi>
                  </span>
                </MenuRow>
              ))}
              <MenuRow checked={!c.due} onSelect={() => p.onUpdate({ ...c, due: undefined })}>
                <Glyph name="x" size={14} className="text-secondary" />
                <span className="flex-1"><bdi>{L.noDueDate}</bdi></span>
              </MenuRow>
            </Menu>
          ))}
          {propRow(L.cycle, (
            <span className="inline-flex min-h-[30px] -translate-y-px items-center gap-1.5 px-2 text-[13px] leading-[18px]">
              <Glyph name="cycle" size={14} className="-translate-y-px text-secondary" />
              {c.inCycle
                ? <span className="text-foreground"><bdi dir="ltr">{p.cycle.name} · {p.cycle.start} to {p.cycle.end}</bdi></span>
                : <span className="text-muted"><bdi>{L.notInCycle}</bdi></span>}
            </span>
          ))}
        </div>

        <DetailsSections key={c.id} labels={L} card={c} people={p.people} activity={p.activity}
          onUpdate={p.onUpdate} onComment={p.onComment} />
      </div>
    </div>
  );
}
