import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cn } from "./cn";
import { sampleIntegrations } from "./data";
import { IntegrationDrawer } from "./drawer";
import { FilterPill, IntegrationRow, SearchField } from "./parts";
import {
  DEFAULT_LABELS,
  type Integration,
  type IntegrationFilter,
  type IntegrationsProps,
  type SyncFrequency,
} from "./types";

const CATEGORIES = ["Communication", "Storage", "Analytics"] as const;

export function Integrations({
  integrations = sampleIntegrations,
  labels: labelOverrides,
  connectDelay = 1200,
  onConnect,
  onDisconnect,
  onSyncChange,
  className,
}: IntegrationsProps) {
  const labels = { ...DEFAULT_LABELS, ...labelOverrides };
  const reduced = useReducedMotion();
  const [items, setItems] = useState<Integration[]>(integrations);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<IntegrationFilter>("all");
  const [connectingId, setConnectingId] = useState<string | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const [status, setStatus] = useState(labels.statusIdle);
  const filterRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const timers = useRef<number[]>([]);

  const filters: Array<{ value: IntegrationFilter; label: string; count: number }> = [
    { value: "all", label: labels.all, count: items.length },
    { value: "connected", label: labels.connected, count: items.filter((i) => i.connected).length },
    ...CATEGORIES.map((c) => ({
      value: c as IntegrationFilter,
      label: c,
      count: items.filter((i) => i.category === c).length,
    })),
  ];

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (filter === "connected" && !item.connected) return false;
      if (filter !== "all" && filter !== "connected" && item.category !== filter) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q)
      );
    });
  }, [items, query, filter]);

  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);

  const openItem = items.find((i) => i.id === openId) ?? null;

  const connect = (item: Integration) => {
    if (connectingId) return;
    setConnectingId(item.id);
    const timer = window.setTimeout(() => {
      setItems((prev) =>
        prev.map((i) =>
          i.id === item.id
            ? {
                ...i,
                connected: true,
                connectedBy: i.connectedBy ?? "Emma Collins",
                connectedOn: i.connectedOn ?? "Sep 3",
                orb: i.orb ?? { base: "oklch(72% 0.09 255)", pool: "oklch(62% 0.14 285)", rim: "oklch(48% 0.12 265)" },
                sync: i.sync ?? "real-time",
              }
            : i,
        ),
      );
      setConnectingId(null);
      setStatus(labels.statusConnected(item.name));
      onConnect?.(item);
    }, reduced ? 0 : connectDelay);
    timers.current.push(timer);
  };

  const disconnect = (item: Integration) => {
    setItems((prev) => prev.map((i) => (i.id === item.id ? { ...i, connected: false } : i)));
    setOpenId(null);
    setStatus(labels.statusDisconnected(item.name));
    onDisconnect?.(item);
  };

  const changeSync = (item: Integration, sync: SyncFrequency) => {
    setItems((prev) => prev.map((i) => (i.id === item.id ? { ...i, sync } : i)));
    onSyncChange?.(item, sync);
  };

  const onQuery = (value: string) => {
    setQuery(value);
    const q = value.trim();
    if (!q) {
      setStatus(labels.statusIdle);
      return;
    }
    const count = items.filter(
      (i) =>
        i.name.toLowerCase().includes(q.toLowerCase()) ||
        i.category.toLowerCase().includes(q.toLowerCase()),
    ).length;
    setStatus(labels.statusResults(count, q));
  };

  const selectFilter = (value: IntegrationFilter, announce = true) => {
    setFilter(value);
    if (announce) {
      const count =
        value === "all"
          ? items.length
          : value === "connected"
            ? items.filter((i) => i.connected).length
            : items.filter((i) => i.category === value).length;
      setStatus(value === "all" ? labels.statusIdle : labels.statusFilter(count, value));
    }
  };

  const onFilterKeyDown = (index: number) => (e: React.KeyboardEvent) => {
    const rtl = document.dir === "rtl";
    let next: number | null = null;
    if (e.key === "ArrowRight") next = index + (rtl ? -1 : 1);
    else if (e.key === "ArrowLeft") next = index + (rtl ? 1 : -1);
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = filters.length - 1;
    if (next === null) return;
    e.preventDefault();
    const wrapped = (next + filters.length) % filters.length;
    selectFilter(filters[wrapped]!.value);
    filterRefs.current[wrapped]?.focus();
  };

  return (
    <div className={cn("@container w-full", className)}>
      <section className="rounded-2xl border border-border bg-surface p-8 text-foreground @max-[720px]:p-4">
        <header className="flex items-start justify-between gap-5 px-5 pt-4 @max-[720px]:flex-col @max-[720px]:gap-3 @max-[720px]:px-4 @max-[720px]:pt-[14px]">
          <div>
            <h2 className="text-[15px] leading-[16.5px] font-medium tracking-[-0.15px]">{labels.title}</h2>
            <p className="mt-0.5 text-xs leading-[16.8px] tracking-[-0.12px] text-secondary">
              <bdi dir="ltr">{labels.subtitle}</bdi>
            </p>
          </div>
          <SearchField labels={labels} query={query} onQuery={onQuery} />
        </header>

        <div
          role="radiogroup"
          aria-label={labels.title}
          className="flex flex-wrap gap-x-0.5 gap-y-1 px-2 pt-3 @max-[720px]:gap-x-1 @max-[720px]:px-1.5 @max-[720px]:pt-2"
        >
          {filters.map((f, i) => (
            <FilterPill
              key={f.value}
              label={f.label}
              count={f.count}
              selected={filter === f.value}
              tabIndex={filter === f.value ? 0 : -1}
              onSelect={() => selectFilter(f.value)}
              onKeyDown={onFilterKeyDown(i)}
              refCallback={(el) => {
                filterRefs.current[i] = el;
              }}
            />
          ))}
        </div>

        <div className="pt-3">
          {visible.length > 0 ? (
            <motion.ul layout={!reduced} className="border-t border-border">
              <AnimatePresence initial={false}>
                {visible.map((item, i) => (
                  <IntegrationRow
                    key={item.id}
                    item={item}
                    labels={labels}
                    first={i === 0}
                    connecting={connectingId === item.id}
                    onOpen={() => setOpenId(item.id)}
                    onConnect={() => connect(item)}
                  />
                ))}
              </AnimatePresence>
            </motion.ul>
          ) : (
            <div className="border-t border-border px-5 py-10 text-center">
              <p className="text-[13px] leading-[18.2px] font-medium tracking-[-0.13px] text-foreground">
                {labels.noMatch(query.trim())}
              </p>
              <p className="mt-1 text-xs leading-[16.8px] tracking-[-0.12px] text-secondary">
                <bdi dir="ltr">{labels.noMatchHint}</bdi>
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setStatus(labels.statusIdle);
                }}
                className="mt-4 inline-flex h-8 items-center rounded-xl border border-border bg-surface px-3 text-[13px] leading-[18.2px] font-medium tracking-[-0.13px] text-secondary transition-colors duration-150 outline-none hover:bg-surface-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-[var(--focus-outline)]"
              >
                {labels.clearSearch}
              </button>
            </div>
          )}
        </div>

        <footer className="sr-only">
          <p role="status" aria-live="polite">
            {status}
          </p>
        </footer>
      </section>

      <IntegrationDrawer
        item={openItem}
        labels={labels}
        connecting={connectingId === openItem?.id}
        onClose={() => setOpenId(null)}
        onConnect={connect}
        onDisconnect={disconnect}
        onSyncChange={changeSync}
      />
    </div>
  );
}
