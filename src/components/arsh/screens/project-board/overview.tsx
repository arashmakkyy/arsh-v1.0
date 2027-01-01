import { motion, useReducedMotion } from "motion/react";
import { Check, ChevronDown, ChevronRight, CircleAlert, Flag, Pause, Plus, TriangleAlert } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { cn } from "./cn";
import { PEOPLE } from "./data";
import { ProjectGlyph } from "./glyphs";
import type { ProjectBoardLabels } from "./labels";
import { motionTokens } from "./motion";
import { TaskRow, type RowHandlers } from "./rows";
import type { BoardTask, Health, Project } from "./types";
import { FOCUS, Orb, PickMenu, TEXT_BTN } from "./ui";

const HEALTHS: Health[] = ["On track", "At risk", "Off track", "Paused"];
const HEALTH_ICON: Record<Health, React.ReactNode> = {
  "On track": <Check size={15} strokeWidth={2} className="shrink-0 text-success" aria-hidden="true" />,
  "At risk": <TriangleAlert size={15} strokeWidth={1.6} className="shrink-0" style={{ color: "var(--warning)" }} aria-hidden="true" />,
  "Off track": <CircleAlert size={15} strokeWidth={1.6} className="shrink-0 text-danger" aria-hidden="true" />,
  Paused: <Pause size={15} strokeWidth={1.6} className="shrink-0 text-muted" aria-hidden="true" />,
};

function Counter({ value }: { value: number }) {
  const reduce = useReducedMotion();
  const [shown, setShown] = useState(reduce ? value : 0);
  const prev = useRef(0);
  useEffect(() => {
    if (reduce) { setShown(value); return; }
    const from = prev.current;
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const k = Math.min(1, (now - start) / 600);
      setShown(Math.round(from + (value - from) * (1 - Math.pow(1 - k, 3))));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    prev.current = value;
    return () => cancelAnimationFrame(raf);
  }, [value, reduce]);
  return <>{shown}</>;
}

export interface OverviewProps {
  L: ProjectBoardLabels; project: Project; health: Health; pct: number;
  open: number; milestoneId: string; tasks: BoardTask[]; done: number;
  total: number; handlers: RowHandlers; selectedId?: string;
  onHealth: (h: Health) => void; onMilestone: (id: string) => void;
  onAllTasks: () => void; onNewTask: () => void;
}

export function Overview(p: OverviewProps) {
  const { L, project } = p;
  const milestone = project.milestones.find((m) => m.id === p.milestoneId) ?? project.milestones[0]!;
  const stack = project.team.slice(0, 4);
  const extra = project.team.length - stack.length;
  const stat = "px-[19px] py-4 max-[679px]:px-3.5";
  const statLabel = "text-xs leading-[16.8px] text-muted";
  const statValue = "font-[family-name:var(--font-display)] text-[22px] font-medium leading-[22px] tracking-[-0.44px] text-foreground";
  return (
    <div>
      <div className="flex items-center gap-2">
        <h1 className="flex min-w-0 items-center gap-2.5 font-[family-name:var(--font-display)] text-xl font-medium leading-[22px] tracking-[-0.4px] text-foreground max-[679px]:text-[19px]">
          <ProjectGlyph icon={project.icon} tone={project.tone} size={20} />
          <span className="truncate max-[679px]:overflow-visible">{project.name}</span>
        </h1>
        <PickMenu label={L.status} value={p.health} width={216}
          onPick={(v) => p.onHealth(v as Health)}
          options={HEALTHS.map((h) => ({ value: h, label: h, icon: HEALTH_ICON[h] }))}
          trigger={
            <button type="button" className={cn(TEXT_BTN, "shrink-0 gap-1 text-secondary hover:bg-surface-muted data-[state=open]:bg-surface-muted")}>
              {p.health}
              <ChevronDown size={14} strokeWidth={1.5} className="text-muted" aria-hidden="true" />
            </button>
          } />
        <div className="ms-auto hidden items-center min-[680px]:flex" aria-label={L.team}>
          {stack.map((m, i) => (
            <span key={m.person} className={cn(i > 0 && "-ms-0.5")} title={PEOPLE[m.person]?.name}>
              <Orb person={m.person} size={24} className="ring-2 ring-surface" />
            </span>
          ))}
          {extra > 0 ? (
            <span className="ms-1 grid size-6 place-items-center rounded-full border border-border bg-surface text-[10px] font-medium leading-[14px] text-secondary">
              <bdi dir="ltr">+{extra}</bdi>
            </span>
          ) : null}
        </div>
      </div>
      <p className="mt-3 max-w-[640px] text-[13px] leading-[18.2px] text-secondary">{project.summary}</p>
      <div className="mt-6 grid grid-cols-[2fr_1fr_1fr] divide-x divide-border-subtle rounded-2xl border border-border bg-surface max-[679px]:mt-5 rtl:divide-x-reverse">
        <div className={stat}>
          <div className={statLabel}>{L.progress}</div>
          <div className="mt-2.5 flex items-center gap-4 max-[679px]:gap-2.5">
            <span className={statValue}><bdi dir="ltr"><Counter value={p.pct} />%</bdi></span>
            <span className="box-border h-[7px] w-[140px] max-w-full shrink-0 overflow-hidden rounded-full border border-border bg-surface-muted max-[679px]:w-[85px] max-[359px]:w-[50px]" role="progressbar"
              aria-valuenow={p.pct} aria-valuemin={0} aria-valuemax={100} aria-label={L.progress}>
              <motion.span className="block h-full rounded-full bg-[color-mix(in_oklch,var(--foreground)_78%,var(--surface))]"
                initial={false} animate={{ width: `${p.pct}%` }} transition={motionTokens.spring.smooth} />
            </span>
          </div>
        </div>
        <div className={stat}>
          <div className={statLabel}>{L.openTasks}</div>
          <div className={cn(statValue, "mt-2.5")}><bdi dir="ltr"><Counter value={p.open} /></bdi></div>
        </div>
        <div className={stat}>
          <div className={statLabel}>{L.launch}</div>
          <div className={cn(statValue, "mt-2.5 leading-[24.2px]")}><bdi dir="ltr">{project.launch}</bdi></div>
        </div>
      </div>
      <div className="mt-7 flex h-8 items-center gap-2 max-[679px]:mt-5 max-[359px]:h-auto max-[359px]:flex-wrap">
        <PickMenu label={L.milestone} value={milestone.id} width={234}
          onPick={p.onMilestone}
          options={project.milestones.map((m) => ({
            value: m.id, label: m.name, sub: m.date,
            icon: <Flag size={15} strokeWidth={1.5} className="text-muted" aria-hidden="true" />,
          }))}
          trigger={
            <button type="button" className={cn("-ms-[19px] flex h-[34px] items-center gap-2 rounded-full px-3 text-[17px] font-medium leading-[23.8px] text-secondary transition-colors hover:bg-surface-muted data-[state=open]:bg-surface-muted", FOCUS)}>
              {milestone.name}
              <ChevronDown size={14} strokeWidth={1.5} className="text-muted" aria-hidden="true" />
            </button>
          } />
        <span className="hidden text-xs leading-[16.8px] text-muted min-[680px]:block">
          <bdi dir="ltr">{p.done} {L.ofDone} {p.total}</bdi> done
        </span>
        <span className="ms-auto flex items-center gap-1 max-[359px]:ms-0 max-[359px]:mt-2 max-[359px]:w-full">
          <button type="button" onClick={p.onAllTasks}
            className={cn(TEXT_BTN, "hidden text-secondary hover:bg-surface-muted min-[680px]:inline-flex")}>
            {L.allTasks}
            <ChevronRight size={16} strokeWidth={1.5} className="text-muted rtl:-scale-x-100" aria-hidden="true" />
          </button>
          <button type="button" onClick={p.onNewTask}
            className={cn(TEXT_BTN, "bg-foreground text-background hover:opacity-90")}>
            <Plus size={16} strokeWidth={1.5} aria-hidden="true" />
            {L.newTask}
          </button>
        </span>
      </div>
      <div className="-mx-[10px] mt-3 flex flex-col gap-px">
        {p.tasks.map((t) => (
          <TaskRow key={t.id} task={t} L={L} mode="overview" handlers={p.handlers} selected={t.id === p.selectedId} />
        ))}
      </div>
    </div>
  );
}
