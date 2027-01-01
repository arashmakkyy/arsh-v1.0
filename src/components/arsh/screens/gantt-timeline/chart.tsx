import { useEffect, useRef, useState } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import { Avatar, ConflictDisc } from "./avatar";
import { DAY, addDays, diffDays, fmtDay, monthName, parseDay, taskStatus } from "./dates";
import type { GanttTask } from "./types";

export interface Lane { id: string; name: string; tasks: GanttTask[] }
interface ChartProps {
  lanes: Lane[]; allTasks: GanttTask[]; rangeStart: string; rangeDays: number;
  dayW: number; today: string; collapsed: string[]; selectedId: string | null;
  scrollSignal: number; narrow: boolean;
  onToggleLane: (id: string) => void; onSelect: (t: GanttTask) => void;
  onCommit: (id: string, start: string, end: string, kind: "move" | "resize") => void;
}
const ROW = 48;
const fade = (left: number, scrollX: number) => left < scrollX + 24 ? { maskImage: `linear-gradient(to right, transparent ${scrollX - left}px, black ${scrollX - left + 28}px)` } : {};
const trackBg = "light-dark(color-mix(in oklab, var(--accent) 13%, var(--surface)), color-mix(in oklab, var(--accent) 17%, var(--surface)))",
  trackSelBg = "light-dark(color-mix(in oklab, var(--accent) 22%, var(--surface)), color-mix(in oklab, var(--accent) 24%, var(--surface)))",
  fillBg = "light-dark(color-mix(in oklab, var(--accent) 32%, var(--surface)), color-mix(in oklab, var(--accent) 38%, var(--surface)))";

export function Chart(p: ChartProps) {
  const scroller = useRef<HTMLDivElement>(null);
  const [scrollX, setScrollX] = useState(0); const [scrollY, setScrollY] = useState(0); const [viewH, setViewH] = useState(9999);
  const [drag, setDrag] = useState<{ id: string; dx: number; mode: "move" | "start" | "end" } | null>(null);
  const namesW = p.narrow ? 136 : 252;
  const chartW = p.rangeDays * p.dayW;
  const x = (iso: string) => diffDays(p.rangeStart, iso) * p.dayW;
  const visible = p.lanes.flatMap((l) => (p.collapsed.includes(l.id) ? [] : l.tasks));
  const rowIndex = new Map<string, number>();
  let r = 0;
  for (const lane of p.lanes) {
    r++;
    if (!p.collapsed.includes(lane.id)) for (const t of lane.tasks) rowIndex.set(t.id, r++);
  }
  const totalRows = r;

  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    const place = () => { setViewH(el.clientHeight); const w = Math.max(0, el.clientWidth - namesW); el.scrollLeft = Math.max(0, x(p.today) - (p.narrow ? 0.3 * w - 7 : 0.285 * w + 5)); };
    place();
    const ro = new ResizeObserver(place); ro.observe(el);
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [p.dayW, p.scrollSignal, namesW]);

  const startDrag = (e: React.PointerEvent, t: GanttTask, mode: "move" | "start" | "end") => {
    if (e.button !== 0) return;
    e.preventDefault();
    const x0 = e.clientX;
    let dx = 0;
    const move = (ev: PointerEvent) => { dx = ev.clientX - x0; setDrag({ id: t.id, dx, mode }); };
    const up = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      setDrag(null);
      const days = Math.round(dx / p.dayW);
      if (days === 0) { p.onSelect(t); return; }
      if (mode === "move") p.onCommit(t.id, addDays(t.start, days), addDays(t.end, days), "move");
      else if (mode === "start") {
        const s = addDays(t.start, days);
        if (parseDay(s) <= parseDay(t.end)) p.onCommit(t.id, s, t.end, "resize");
      } else {
        const en = addDays(t.end, days);
        if (parseDay(en) >= parseDay(t.start)) p.onCommit(t.id, t.start, en, "resize");
      }
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };

  const months: { label: string; x: number }[] = [];
  const mondays: { label: string; x: number }[] = [];
  for (let i = 0; i < p.rangeDays; i++) {
    const t = parseDay(p.rangeStart) + i * DAY;
    const d = new Date(t);
    if (d.getUTCDate() === 1 || i === 0)
      months.push({ label: monthName(t) + (d.getUTCMonth() === 0 || i === 0 ? ` ${d.getUTCFullYear()}` : ""), x: i * p.dayW });
    if (d.getUTCDay() === 1) mondays.push({ label: String(d.getUTCDate()), x: i * p.dayW });
  }
  const weekends: number[] = [];
  for (let i = 0; i < p.rangeDays; i++) {
    const dow = new Date(parseDay(p.rangeStart) + i * DAY).getUTCDay();
    if (dow === 6) weekends.push(i * p.dayW);
  }

  const bar = (t: GanttTask) => {
    const status = taskStatus(t, p.allTasks, p.today);
    const d = drag?.id === t.id ? drag : null;
    const snap = d ? Math.round(d.dx / p.dayW) * p.dayW : 0;
    if (t.milestone) {
      const cx = x(t.start) + p.dayW / 2 + (d?.mode === "move" ? snap : 0);
      return (
        <div key={t.id} role="button" tabIndex={0} aria-roledescription="Milestone" aria-pressed={p.selectedId === t.id}
          aria-label={`${t.name}, ${fmtDay(t.start)}`}
          onPointerDown={(e) => startDrag(e, t, "move")}
          onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); p.onSelect(t); } }}
          className="absolute top-3 flex h-6 cursor-grab items-center outline-none focus-visible:ring-2 focus-visible:ring-accent"
          style={{ insetInlineStart: cx - 9 }}>
          <span aria-hidden className={`block size-[13px] rotate-45 rounded-[3px] ${status === "conflict" ? "bg-[color:var(--danger)]" : "bg-accent"}`} />
          <span className="ms-3.5 whitespace-nowrap text-xs font-medium">{t.name}</span>
          <span className="ms-2 whitespace-nowrap text-xs text-[color:var(--text-muted)]">{fmtDay(t.start)}</span>
        </div>
      );
    }
    const left = x(t.start) + (d && d.mode !== "end" ? snap : 0);
    const width = Math.max(p.dayW, (diffDays(t.start, t.end) + 1) * p.dayW + (d?.mode === "end" ? snap : d?.mode === "start" ? -snap : 0));
    const pct = Math.round((t.progress ?? 0) * 100);
    return (
      <div key={t.id} role="button" tabIndex={0} aria-roledescription="Task bar" aria-pressed={p.selectedId === t.id}
        aria-label={`${t.name}, ${fmtDay(t.start)} to ${fmtDay(t.end)}, ${diffDays(t.start, t.end) + 1} days, ${pct}% done${status === "conflict" ? ", starts before a task it depends on ends" : ""}`}
        onPointerDown={(e) => startDrag(e, t, "move")}
        onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); p.onSelect(t); } }}
        className={`absolute top-3 h-6 cursor-grab touch-none overflow-hidden rounded-[7px] outline-none focus-visible:ring-2 focus-visible:ring-accent ${
          status === "conflict" ? "shadow-[inset_0_1.5px_0_var(--danger),inset_0_-1.5px_0_var(--danger),inset_-1.5px_0_0_var(--danger)]" : p.selectedId === t.id ? "ring-[1.5px] ring-accent" : "ring-1 ring-[color-mix(in_oklab,var(--accent)_28%,transparent)]"}`}
        style={{ insetInlineStart: left, width, background: p.selectedId === t.id ? trackSelBg : trackBg, ...fade(left, scrollX) }}>
        <span aria-hidden className="absolute inset-y-0 start-0" style={{ width: `${pct}%`, minWidth: pct > 0 ? 10 : 0, background: fillBg }} />
        <span aria-hidden onPointerDown={(e) => { e.stopPropagation(); startDrag(e, t, "start"); }} className="absolute inset-y-0 start-0 z-10 w-2 cursor-ew-resize" />
        <span aria-hidden onPointerDown={(e) => { e.stopPropagation(); startDrag(e, t, "end"); }} className="absolute inset-y-0 end-0 z-10 w-2 cursor-ew-resize" />
        {(() => {
          const clamp = scrollX + 8 - left;
          return clamp > 8 && left + width > scrollX + 96 ? (
            <span className="absolute inset-y-0 flex items-center text-xs font-medium tabular-nums" style={{ insetInlineStart: clamp }}>
              {pct}<span className="ms-px">%</span>
            </span>
          ) : (
            <span className={`relative flex h-full items-center px-2 text-xs font-medium tabular-nums ${pct >= 100 ? "justify-start" : "justify-center"}`}>
              {pct}<span className="ms-px">%</span>
            </span>
          );
        })()}
      </div>
    );
  };

  const arrows = visible.flatMap((t) =>
    (t.dependsOn ?? []).flatMap((depId) => {
      const dep = p.allTasks.find((a) => a.id === depId);
      if (!dep || !rowIndex.has(depId) || !rowIndex.has(t.id)) return [];
      const x1 = dep.milestone ? x(dep.start) + p.dayW / 2 + 9 : x(dep.end) + p.dayW;
      const y1 = rowIndex.get(depId)! * ROW + ROW / 2;
      const x2 = t.milestone ? x(t.start) + p.dayW / 2 - 11 : x(t.start) - 3;
      const y2 = rowIndex.get(t.id)! * ROW + ROW / 2;
      const conflict = taskStatus(t, p.allTasks, p.today) === "conflict" && parseDay(t.start) < parseDay(dep.end);
      const mid = x1 + 10;
      return [{ id: `${depId}-${t.id}`, conflict, d: p.narrow ? `M ${Math.min(scrollX, x2)} ${y2} H ${x2}` : `M ${x1} ${y1} H ${mid} V ${y2} H ${x2}` }];
    }),
  );

  return (
    <div ref={scroller} dir="ltr" className="relative mx-0 mt-[9px] min-h-0 flex-1 overflow-auto min-[600px]:mx-8 min-[600px]:mt-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" style={p.narrow ? { maskImage: "linear-gradient(to right, black calc(100% - 32px), transparent calc(100% - 2px)), linear-gradient(to bottom, black calc(100% - 24px), transparent calc(100% - 4px))", maskComposite: "intersect", WebkitMaskComposite: "source-in" } : undefined} onScroll={(e) => { setScrollX(e.currentTarget.scrollLeft); setScrollY(e.currentTarget.scrollTop); }}>
      <div className="relative" style={{ width: namesW + chartW, minHeight: "100%" }}>
        <div className="sticky top-0 z-30 flex h-[52px] bg-surface">
          <div className="sticky start-0 z-10 flex shrink-0 items-end bg-surface px-5 pb-2 text-xs text-[color:var(--text-muted)]"
            style={{ width: namesW }}>{visible.length} tasks</div>
          <div className="relative shrink-0" style={{ width: chartW }}>
            {months.map((m) => (
              <span key={m.label + m.x} className="absolute top-[9px] whitespace-nowrap ps-2 text-xs font-medium" style={{ insetInlineStart: m.x }}>{m.label}</span>
            ))}
            {mondays.map((m) => (
              <span key={m.x} className="absolute top-[26px] text-xs text-[color:var(--text-muted)] tabular-nums" style={{ insetInlineStart: m.x + 5 }}>{m.label}</span>
            ))}
            <span className="absolute top-[27px] z-10 -translate-x-1/2 whitespace-nowrap rounded-full bg-accent px-[7px] text-xs font-medium leading-[18px] text-[color:var(--accent-foreground)]"
              style={{ insetInlineStart: x(p.today) + p.dayW / 2 }}>Today</span>
          </div>
        </div>
        <div className="relative flex" style={{ height: Math.max(totalRows * ROW, 1) }}>
          <div className="sticky start-0 z-20 shrink-0 bg-surface" style={{ width: namesW }}>
            {p.lanes.map((lane) => {
              const folded = p.collapsed.includes(lane.id); const li = p.lanes.slice(0, p.lanes.indexOf(lane)).reduce((a, l) => a + 1 + (p.collapsed.includes(l.id) ? 0 : l.tasks.length), 0); const off = (row: number) => { const c = 52 + row * ROW + ROW / 2; return c > scrollY + viewH || c < scrollY + 52; };
              return (
                <div key={lane.id}>
                  <button type="button" aria-expanded={!folded} disabled={off(li)} onClick={() => p.onToggleLane(lane.id)}
                    className="flex h-12 w-full items-center gap-[9px] border-t border-[color:var(--border-subtle)] ps-3 pe-4 text-start hover:bg-surface-muted">
                    {folded ? <ChevronRight size={14} strokeWidth={1.5} className="text-[color:var(--text-muted)]" />
                      : <ChevronDown size={14} strokeWidth={1.5} className="text-[color:var(--text-muted)]" />}
                    <span className="min-w-0 flex-1 truncate text-[13px] font-medium">{lane.name}</span>
                    <span className="text-xs text-[color:var(--text-muted)] tabular-nums">{lane.tasks.length}</span>
                  </button>
                  {!folded && lane.tasks.map((t, i) => {
                    const status = taskStatus(t, p.allTasks, p.today);
                    return (
                      <button key={t.id} type="button" disabled={off(li + 1 + i)} onClick={() => p.onSelect(t)} aria-pressed={p.selectedId === t.id}
                        className={`flex h-12 w-full items-center gap-2 border-t border-[color:var(--border-subtle)] px-4 text-start ${
                          p.selectedId === t.id ? "bg-[color-mix(in_oklab,var(--accent)_9%,transparent)] font-medium text-accent" : "hover:bg-surface-muted"}`}>
                        {!p.narrow && (t.milestone
                          ? <span aria-hidden className="mx-[3.5px] block size-[13px] shrink-0 rotate-45 rounded-[3px] bg-accent" />
                          : <Avatar person={t.assignee} size={20} />)}
                        <span className={`min-w-0 flex-1 text-[13px] ${p.narrow ? "leading-tight" : "truncate"}`}>{t.name}</span>
                        {status === "conflict" && <ConflictDisc size={14} />}
                        {!p.narrow && <span className="text-xs text-[color:var(--text-muted)] tabular-nums">{fmtDay(t.milestone ? t.start : t.end)}</span>}
                      </button>
                    );
                  })}
                </div>
              );
            })}
          </div>
          <div className="relative shrink-0" style={{ width: chartW }}>
            {weekends.map((wx) => (
              <span key={wx} aria-hidden className="absolute inset-y-0 bg-[color-mix(in_oklab,var(--foreground)_2.5%,transparent)]"
                style={{ insetInlineStart: wx, width: p.dayW * 2 }} />
            ))}
            {mondays.map((m) => (
              <span key={m.x} aria-hidden className="absolute inset-y-0 w-px bg-[color:var(--border-subtle)]" style={{ insetInlineStart: m.x }} />
            ))}
            {Array.from({ length: totalRows + 1 }, (_, i) => (
              <span key={i} aria-hidden className="absolute inset-x-0 h-px bg-[color:var(--border-subtle)]" style={{ top: i * ROW }} />
            ))}
            <span aria-hidden className="absolute inset-y-0 z-10 w-px bg-accent" style={{ insetInlineStart: x(p.today) + p.dayW / 2 }} />
            <svg aria-hidden className="pointer-events-none absolute inset-0 z-[5]" width={chartW} height={totalRows * ROW}>
              <defs>
                <marker id="gantt-arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto">
                  <path d="M0 0L8 4L0 8z" className="fill-[color:var(--text-muted)] opacity-40" />
                </marker>
                <marker id="gantt-arrow-red" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto">
                  <path d="M0 0L8 4L0 8z" className="fill-[color:var(--danger)] opacity-40" />
                </marker>
              </defs>
              {arrows.map((a) => (
                <path key={a.id} d={a.d} fill="none" strokeWidth="1"
                  className={a.conflict ? "stroke-[color:var(--danger)]" : "stroke-[color:var(--text-muted)]"}
                  markerEnd={`url(#${a.conflict ? "gantt-arrow-red" : "gantt-arrow"})`} opacity="0.4" />
              ))}
            </svg>
            {p.lanes.map((lane) => {
              const laneRow = (() => { let i = 0; for (const l of p.lanes) { if (l.id === lane.id) return i; i += 1 + (p.collapsed.includes(l.id) ? 0 : l.tasks.length); } return i; })();
              const s = Math.min(...lane.tasks.map((t) => parseDay(t.start))), en = Math.max(...lane.tasks.map((t) => parseDay(t.end)));
              const doneW = lane.tasks.reduce((acc, t) => acc + (t.milestone ? 0 : (diffDays(t.start, t.end) + 1) * (t.progress ?? 0)), 0);
              const totW = lane.tasks.reduce((acc, t) => acc + (t.milestone ? 0 : diffDays(t.start, t.end) + 1), 0);
              return (
                <div key={lane.id}>
                  <div aria-hidden className="absolute h-[5px] overflow-hidden rounded-full bg-[color-mix(in_oklab,var(--foreground)_10%,transparent)]"
                    style={{ top: laneRow * ROW + 21.5, insetInlineStart: ((s - parseDay(p.rangeStart)) / DAY) * p.dayW, width: ((en - s) / DAY + 1) * p.dayW, ...fade(((s - parseDay(p.rangeStart)) / DAY) * p.dayW, scrollX) }}>
                    <span className="block h-full rounded-full bg-[color-mix(in_oklab,var(--accent)_55%,transparent)]"
                      style={{ width: totW ? `${(doneW / totW) * 100}%` : 0 }} />
                  </div>
                  {!p.collapsed.includes(lane.id) && lane.tasks.map((t, i) => (
                    <div key={t.id} className="absolute inset-x-0" style={{ top: (laneRow + 1 + i) * ROW, height: ROW }}>{bar(t)}</div>
                  ))}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
