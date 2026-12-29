import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowUp, CheckCheck } from "lucide-react";
import { sampleActivities, sampleIncoming } from "./data";
import { Orb } from "./orb";
import { Row } from "./row";
import { motionTokens, pickTransition } from "./motion";
import { DEFAULT_LABELS, type Activity, type ActivityFeedProps, type ActivityType } from "./types";
import { cn } from "./cn";

type Filter = "all" | ActivityType;
const RANGE_DAYS = { today: 0, week: 6, month: 30 } as const;
const ACCENT_TEXT = "text-[oklch(from_var(--accent)_max(l,min(l+0.08,0.63))_c_h)]";
const ACCENT_TINT = "bg-[color-mix(in_oklab,var(--accent)_8%,transparent)]";

function dayLabel(offset: number, today: Date, labels: typeof DEFAULT_LABELS) {
  const d = new Date(today);
  d.setDate(d.getDate() - offset);
  const date = d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  const name = offset === 0 ? labels.today : offset === 1 ? labels.yesterday : d.toLocaleDateString("en-US", { weekday: "long" });
  return { name, date };
}

/** Rolling digit counter for the unread pill. */
function RollingCount({ value }: { value: number }) {
  return (
    <span className="relative inline-block h-4 w-[8px] overflow-hidden" aria-hidden="true">
      <motion.span className="absolute start-0 top-0 flex flex-col" animate={{ y: -value * 16 }} transition={motionTokens.spring.snappy}>
        {Array.from({ length: 10 }, (_, i) => <span key={i} className="h-4 leading-4">{i}</span>)}
      </motion.span>
    </span>
  );
}

export function ActivityFeed({
  items: itemsProp, incoming: incomingProp, incomingInterval = 6000, today: todayProp,
  defaultRange = "week", onRead, title = "Activity", labels: labelsProp, className,
}: ActivityFeedProps) {
  const labels = { ...DEFAULT_LABELS, ...labelsProp };
  const reduced = !!useReducedMotion();
  const [items, setItems] = useState<Activity[]>(() => itemsProp ?? sampleActivities);
  const [queued, setQueued] = useState<Activity[]>([]);
  const [filter, setFilter] = useState<Filter>("all");
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const [sweep, setSweep] = useState<number | null>(null);
  const [announce, setAnnounce] = useState("");
  const incoming = useRef(incomingProp ?? sampleIncoming);
  const listRef = useRef<HTMLDivElement>(null);
  const today = useMemo(() => (todayProp ? new Date(`${todayProp}T12:00:00`) : new Date()), [todayProp]);

  useEffect(() => { if (itemsProp) setItems(itemsProp); }, [itemsProp]);

  useEffect(() => {
    if (!incoming.current.length || incomingInterval <= 0) return;
    const t = setInterval(() => {
      const next = incoming.current[0];
      if (!next) return;
      incoming.current = incoming.current.slice(1);
      setQueued(q => [next, ...q]);
    }, incomingInterval);
    return () => clearInterval(t);
  }, [incomingInterval]);

  const inRange = useMemo(() => items.filter(i => i.dayOffset <= RANGE_DAYS[defaultRange]), [items, defaultRange]);
  const counts = useMemo(() => ({
    all: inRange.length,
    comment: inRange.filter(i => i.type === "comment").length,
    change: inRange.filter(i => i.type === "change").length,
    deploy: inRange.filter(i => i.type === "deploy").length,
    file: inRange.filter(i => i.type === "file").length,
  }), [inRange]);
  const visible = useMemo(() => (filter === "all" ? inRange : inRange.filter(i => i.type === filter)), [inRange, filter]);
  const unread = inRange.filter(i => i.unread).length;
  const groups = useMemo(() => {
    const map = new Map<number, Activity[]>();
    for (const i of visible) map.set(i.dayOffset, [...(map.get(i.dayOffset) ?? []), i]);
    return [...map.entries()].sort((a, b) => a[0] - b[0]);
  }, [visible]);

  const markRead = (ids: string[]) => {
    if (!ids.length) return;
    setItems(prev => prev.map(i => (ids.includes(i.id) ? { ...i, unread: false } : i)));
    onRead?.(ids);
  };

  const toggle = (item: Activity) => {
    setExpanded(e => { const n = new Set(e); if (n.has(item.id)) n.delete(item.id); else n.add(item.id); return n; });
    if (item.unread) markRead([item.id]);
  };

  const markAll = () => {
    const ids = visible.filter(i => i.unread).map(i => i.id);
    if (!ids.length) return;
    setSweep(Date.now());
    markRead(ids);
    setAnnounce(`${ids.length} ${labels.markAllRead.toLowerCase()}`);
    setTimeout(() => setSweep(null), reduced ? 60 : 1100);
  };

  const showQueued = () => {
    setItems(prev => [...queued, ...prev]);
    setAnnounce(`${queued.length} ${queued.length === 1 ? labels.newUpdate : labels.newUpdates}`);
    setQueued([]);
    listRef.current?.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
  };

  const filters: Array<{ id: Filter; label: string; count: number }> = [
    { id: "all", label: labels.all, count: counts.all },
    { id: "comment", label: labels.comments, count: counts.comment },
    { id: "change", label: labels.changes, count: counts.change },
    { id: "deploy", label: labels.deploys, count: counts.deploy },
    { id: "file", label: labels.files, count: counts.file },
  ];

  const onFilterKeys = (e: React.KeyboardEvent) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
    const dir = (e.key === "ArrowRight") !== rtl ? 1 : -1;
    const idx = filters.findIndex(f => f.id === filter);
    const next = filters[(idx + dir + filters.length) % filters.length]!;
    setFilter(next.id);
    (e.currentTarget.querySelectorAll("button")[filters.indexOf(next)] as HTMLButtonElement)?.focus();
  };

  let rowIndex = -1;
  return (
    <section className={cn("@container h-full min-h-0 w-full", className)} aria-label={title}>
    <div className="relative flex h-full min-h-0 w-full flex-col overflow-hidden bg-surface text-foreground @min-[560px]:rounded-[24px] @min-[560px]:border @min-[560px]:border-border-subtle @min-[560px]:shadow-[var(--shadow-resting)]">
      <header className="flex items-center justify-between gap-3 px-6 pt-[18px] pb-3.5 max-[559px]:px-6">
        <div className="flex items-center gap-2.5">
          <h2 className="text-[15px] leading-[17px] font-medium"><bdi dir="auto">{title}</bdi></h2>
          {unread > 0 && (
            <span dir="auto" className={cn("hidden h-[22px] items-center gap-1 rounded-full px-2 text-xs font-medium @min-[560px]:inline-flex", ACCENT_TINT, ACCENT_TEXT)}>
              <RollingCount value={Math.min(unread, 9)} />{labels.unread}
            </span>
          )}
        </div>
        <button type="button" onClick={markAll} disabled={!unread} className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-[13px] border border-border-subtle bg-surface px-3 text-[13px] font-medium transition hover:bg-surface-muted disabled:opacity-45">
          <CheckCheck size={14} strokeWidth={1.5} aria-hidden="true" />{labels.markAllRead}
        </button>
      </header>

      <div className="px-6 pb-3.5">
        <div role="group" aria-label={labels.filterLabel} onKeyDown={onFilterKeys} className="inline-flex max-w-full gap-0.5 overflow-x-auto rounded-[14px] bg-surface-muted p-[3px]">
          {filters.map(f => {
            const active = filter === f.id;
            return (
              <button key={f.id} type="button" aria-pressed={active} onClick={() => setFilter(f.id)}
                className={cn("relative inline-flex h-[30px] shrink-0 items-center gap-1.5 rounded-[11px] px-3 text-[13px] font-medium transition-colors", active ? ACCENT_TEXT : "text-muted hover:text-secondary")}>
                {active && <motion.span layoutId="activity-filter" className={cn("absolute inset-0 rounded-[11px] shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--accent)_18%,transparent)]", ACCENT_TINT)} transition={pickTransition(reduced, motionTokens.spring.snappy)} />}
                <span className="relative">{f.label}</span>
                <span className={cn("relative hidden h-[18px] min-w-5 items-center justify-center rounded-full px-1 text-xs font-normal @min-[560px]:inline-flex", active && "bg-[oklch(from_var(--accent)_max(l,min(l+0.08,0.63))_c_h)] font-medium text-white")}>
                  {f.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div ref={listRef} className="relative min-h-0 flex-1 overflow-y-auto border-t border-border-subtle">
        {sweep !== null && !reduced && (
          <motion.div key={sweep} aria-hidden="true" className="pointer-events-none absolute inset-x-4 top-0 z-10 h-px bg-[var(--accent)]"
            initial={{ y: 0, opacity: 0.9 }} animate={{ y: 640, opacity: 0 }} transition={{ duration: 0.95, ease: "easeInOut" }} />
        )}
        <motion.div key={filter} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: reduced ? 0 : 0.22 }} className="pb-10">
          {groups.map(([offset, rows]) => {
            const { name, date } = dayLabel(offset, today, labels);
            return (
              <section key={offset} aria-label={`${name} ${date}`}>
                <h3 className="sticky top-0 z-[5] flex items-baseline gap-2 bg-[color-mix(in_oklab,var(--surface)_88%,transparent)] px-6 pt-4 pb-1.5 text-xs leading-[13px] backdrop-blur-md">
                  <span className="font-medium text-secondary">{name}</span>
                  <span className="font-normal text-muted"><bdi dir="ltr">{date}</bdi></span>
                </h3>
                <ol className="px-3">
                  {rows.map((item, i) => {
                    rowIndex += 1;
                    const idx = rowIndex;
                    return (
                      <Row key={item.id} item={item} labels={labels} expanded={expanded.has(item.id)}
                        sweepDelay={sweep !== null ? idx * 0.09 : null} last={i === rows.length - 1}
                        reduced={reduced} onToggle={toggle} />
                    );
                  })}
                </ol>
              </section>
            );
          })}
        </motion.div>
      </div>

      <AnimatePresence>
        {queued.length > 0 && (
          <motion.button type="button" onClick={showQueued}
            initial={{ opacity: 0, y: reduced ? 0 : 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: reduced ? 0 : 10 }}
            transition={pickTransition(reduced, motionTokens.spring.responsive)}
            className="absolute inset-x-0 bottom-4 z-20 mx-auto inline-flex h-9 w-fit items-center gap-2 rounded-full bg-[oklch(from_var(--accent)_max(l,min(l+0.08,0.63))_c_h)] ps-1.5 pe-3.5 text-[13px] font-medium text-white shadow-[var(--shadow-floating)]">
            <span className="rounded-full shadow-[0_0_0_2px_oklch(1_0_0/0.85)]"><Orb hue={queued[0]!.hue} size={24} /></span>
            {queued.length} {queued.length === 1 ? labels.newUpdate : labels.newUpdates}
            <ArrowUp size={14} strokeWidth={1.5} aria-hidden="true" />
          </motion.button>
        )}
      </AnimatePresence>
      <span role="status" className="sr-only">{announce}</span>
    </div>
    </section>
  );
}

export default ActivityFeed;
