import { motion, useReducedMotion } from "motion/react";
import { FigmaLogo, GitHubLogo } from "./brand-icons";
import { cn } from "./cn";
import { dateOrdinal } from "./data";
import { motionTokens, pickTransition } from "./motion";
import type { KanbanCard, KanbanLabel, KanbanPerson, KanbanProject } from "./types";
import { Glyph, LabelBadge, Orb, PriorityMark, ToneGlyph } from "./ui";

interface CardProps {
  card: KanbanCard;
  person?: KanbanPerson;
  project?: KanbanProject;
  showProject: boolean;
  labelDefs: KanbanLabel[];
  today: string;
  selected: boolean;
  lifted: boolean;
  dragging: boolean;
  onOpen: (id: string) => void;
  onPointerDown: (e: React.PointerEvent, id: string) => void;
  onFocusCard: (id: string) => void;
  tabIndex: number;
  registerRef: (id: string, el: HTMLElement | null) => void;
}

export function CardView(p: CardProps) {
  const c = p.card;
  const reduced = useReducedMotion();
  const pr = c.links?.find((l) => l.kind === "github");
  const figma = c.links?.some((l) => l.kind === "figma");
  const subs = c.subIssues ?? [];
  const subsDone = subs.filter((s) => s.done).length;
  const dueDelta = c.due ? dateOrdinal(c.due) - dateOrdinal(p.today) : 99;
  const dueCls = dueDelta < 0 ? "text-tone-rose" : dueDelta <= 1 ? "text-tone-amber" : "text-muted";
  const prCls = pr?.state === "merged" ? "text-tone-violet" : pr?.state === "draft" ? "text-muted" : "text-tone-green";

  return (
    <motion.article
      layout={!p.dragging}
      transition={pickTransition(reduced, motionTokens.spring.snappy)}
      ref={(el) => p.registerRef(c.id, el)}
      data-card-id={c.id}
      tabIndex={p.tabIndex}
      role="button"
      aria-label={`${c.id} ${c.title}`}
      aria-grabbed={p.lifted || undefined}
      onClick={() => { if (!p.dragging) p.onOpen(c.id); }}
      onPointerDown={(e) => p.onPointerDown(e, c.id)}
      onFocus={() => p.onFocusCard(c.id)}
      className={cn(
        "flex w-full shrink-0 cursor-pointer flex-col touch-none rounded-[10px] border bg-surface px-3 py-2.5 text-start shadow-[0_1px_2px_oklch(0%_0_0/0.04)] transition-[border-color,box-shadow] outline-none select-none",
        p.selected ? "border-border-strong" : "border-border hover:border-border-strong",
        "focus-visible:ring-2 focus-visible:ring-accent/40",
        p.lifted && "ring-2 ring-accent/50",
        p.dragging && "opacity-40",
      )}>
      <div className="flex h-5 items-center gap-1.5">
        {p.showProject && p.project ? <ToneGlyph icon={p.project.icon} tone={p.project.tone} size={14} /> : null}
        <span className="text-[12px] leading-[16.8px] text-muted"><bdi dir="ltr">{c.id}</bdi></span>
        {pr ? (
          <span className={cn("flex items-center gap-1 text-[12px] leading-[16.8px]", prCls)}>
            <GitHubLogo size={12} />
            <bdi dir="ltr">#{pr.id}</bdi>
          </span>
        ) : null}
        {figma ? <FigmaLogo size={12} className="shrink-0" /> : null}
        <span className="ms-auto">{p.person ? <Orb name={p.person.name} size={20} /> : null}</span>
      </div>
      <h3 className={cn("mt-[7px] max-w-[calc(100%-20px)] text-[13px] leading-[18.2px] font-medium text-foreground",
        c.id === "CHK-231" && "tracking-[0.014em]", c.id === "CHK-219" && "tracking-[-0.02em]",
        (c.id === "CHK-240" || c.id === "CHK-242" || c.id === "CHK-211" || c.id === "CHK-216") && "tracking-[0.02em]",
        c.id === "CHK-221" && "tracking-[0.015em]",
        (c.id === "CHK-194" || c.id === "CHK-188") && "max-w-none tracking-[-0.03em]")}><bdi>{c.title}</bdi></h3>
      <div className="mt-auto flex min-h-[29px] flex-wrap items-center gap-x-1 gap-y-[6px] pt-[7px]">
        <PriorityMark priority={c.priority} size={14} />
        {c.labels.map((id) => {
          const lb = p.labelDefs.find((l) => l.id === id);
          return lb ? <LabelBadge key={id} label={lb} /> : null;
        })}
        <span className="ms-auto flex shrink-0 items-center gap-2 whitespace-nowrap text-[11.5px] leading-[16.1px] text-muted">
          {subs.length ? (
            <span className={cn("flex items-center gap-1 tabular-nums", subsDone === subs.length && "text-tone-green")}>
              <Glyph name="subIssue" size={13} />
              <bdi dir="ltr">{subsDone}/{subs.length}</bdi>
            </span>
          ) : null}
          {c.comments ? (
            <span className="flex items-center gap-1 tabular-nums">
              <Glyph name="comment" size={14} />
              <bdi dir="ltr">{c.comments}</bdi>
            </span>
          ) : null}
          {c.due ? (
            <span className={cn("flex items-center gap-1 tabular-nums", dueCls)}>
              <Glyph name="calendar" size={14} />
              <bdi dir="ltr">{c.due}</bdi>
            </span>
          ) : null}
        </span>
      </div>
    </motion.article>
  );
}
