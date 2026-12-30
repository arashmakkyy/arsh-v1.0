import { motion, useReducedMotion } from "motion/react";
import { Check, LoaderCircle, Plus, Search, Settings, X } from "lucide-react";
import { cn } from "./cn";
import { motionTokens, pickTransition } from "./motion";
import type { Integration, IntegrationsLabels } from "./types";

export function AvatarOrb({ orb, size = 32 }: { orb: NonNullable<Integration["orb"]>; size?: number }) {
  const deep = orb.anatomy === "deep-pool";
  return (
    <span
      aria-hidden="true"
      className="relative shrink-0 overflow-hidden rounded-full"
      style={{
        width: size,
        height: size,
        background: [
          `radial-gradient(circle at ${deep ? "36% 22%" : "34% 20%"}, oklch(99% 0.01 250 / ${deep ? 0.5 : 0.55}) 0%, transparent ${deep ? 30 : 32}%)`,
          `radial-gradient(ellipse ${deep ? "100% 52% at 50% 106%" : "110% 72% at 50% 110%"}, ${orb.pool} 0%, ${orb.pool} ${deep ? 48 : 45}%, transparent 84%)`,
          `radial-gradient(ellipse ${deep ? "58% 102% at 106% 36%" : "74% 96% at 110% 36%"}, oklch(${deep ? "92% 0.025 78 / 0.97" : "95% 0.018 80 / 0.95"}) 0%, transparent ${deep ? 78 : 70}%)`,
          deep
            ? `radial-gradient(ellipse 48% 78% at 45% 47%, ${orb.base} 0%, ${orb.base} 42%, transparent 90%)`
            : `radial-gradient(circle at 34% 26%, ${orb.base} 0%, transparent 56%)`,
          `radial-gradient(circle at 50% 42%, oklch(93% 0.025 ${deep ? 262 : 260}) 0%, oklch(86% 0.04 ${deep ? 278 : 275}) 105%)`,
        ].join(", "),
        boxShadow: `inset 0 0 0 1px color-mix(in oklab, ${orb.rim} 70%, transparent), inset -2px -3px 5px color-mix(in oklab, ${orb.rim} 35%, transparent)`,
      }}
    />
  );
}

export function RollingCount({ value }: { value: number }) {
  const reduced = useReducedMotion();
  return (
    <span className="relative grid h-[16.8px] w-2 overflow-hidden" aria-hidden="true">
      <motion.span
        key={value}
        initial={reduced ? false : { y: 14, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={pickTransition(reduced, motionTokens.spring.responsive)}
        className="block"
      >
        {value}
      </motion.span>
    </span>
  );
}

export function FilterPill({
  label,
  count,
  selected,
  onSelect,
  tabIndex,
  onKeyDown,
  refCallback,
}: {
  label: string;
  count: number;
  selected: boolean;
  onSelect: () => void;
  tabIndex: number;
  onKeyDown: (e: React.KeyboardEvent) => void;
  refCallback: (el: HTMLButtonElement | null) => void;
}) {
  const reduced = useReducedMotion();
  return (
    <button
      ref={refCallback}
      type="button"
      role="radio"
      aria-checked={selected}
      aria-label={`${label} ${count}`}
      tabIndex={tabIndex}
      onClick={onSelect}
      onKeyDown={onKeyDown}
      className={cn(
        "relative flex h-7 shrink-0 items-center gap-1.5 rounded-full px-3 text-xs leading-[16.8px] font-medium tracking-[-0.12px] whitespace-nowrap transition-colors duration-150 outline-none",
        "focus-visible:ring-2 focus-visible:ring-[var(--focus-outline)] @max-[720px]:px-2.5",
        selected ? "text-foreground" : "text-secondary hover:text-foreground",
      )}
    >
      {selected ? (
        <motion.span
          layoutId="integrations-filter-pill"
          transition={pickTransition(reduced, motionTokens.spring.responsive)}
          className="absolute inset-0 rounded-[14px] bg-surface-muted shadow-[inset_0_0_0_1px_var(--border)]"
        />
      ) : null}
      <span className="relative">{label}</span>
      <span className={cn("relative", selected ? "text-secondary" : "text-muted")}>
        <RollingCount value={count} />
      </span>
    </button>
  );
}

export function ConnectButton({
  labels,
  connecting,
  onConnect,
}: {
  labels: IntegrationsLabels;
  connecting: boolean;
  onConnect: () => void;
}) {
  const reduced = useReducedMotion();
  return (
    <motion.button
      type="button"
      layout={!reduced}
      disabled={connecting}
      aria-busy={connecting}
      onClick={onConnect}
      transition={pickTransition(reduced, motionTokens.spring.smooth)}
      className="flex h-8 shrink-0 items-center justify-center gap-2 rounded-xl border border-border bg-surface px-3 text-[13px] leading-[18.2px] font-medium tracking-[-0.13px] text-foreground transition-colors duration-150 outline-none hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-[var(--focus-outline)] disabled:cursor-default"
    >
      {connecting ? (
        <LoaderCircle size={16} strokeWidth={1.5} className="animate-spin" aria-hidden="true" />
      ) : (
        <>
          <Plus size={16} strokeWidth={1.5} aria-hidden="true" />
          <span>{labels.connect}</span>
        </>
      )}
    </motion.button>
  );
}

export function ConnectedBadge({ labels }: { labels: IntegrationsLabels }) {
  return (
    <span className="flex shrink-0 flex-col items-start text-xs leading-[16.8px] tracking-[-0.12px] text-foreground">
      <Check size={14} strokeWidth={1.5} aria-hidden="true" />
      <span>{labels.connected}</span>
    </span>
  );
}

export function IntegrationRow({
  item,
  labels,
  connecting,
  first,
  onOpen,
  onConnect,
}: {
  item: Integration;
  labels: IntegrationsLabels;
  connecting: boolean;
  first: boolean;
  onOpen: () => void;
  onConnect: () => void;
}) {
  const reduced = useReducedMotion();
  return (
    <motion.li
      layout={!reduced}
      initial={reduced ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={reduced ? undefined : { opacity: 0 }}
      transition={pickTransition(reduced, motionTokens.spring.smooth)}
      className={cn(
        "grid min-h-[60px] grid-cols-[20px_minmax(0,1fr)_auto] items-center gap-3 bg-surface px-5 py-2.5 transition-colors duration-150",
        "hover:bg-[color-mix(in_oklab,var(--surface-muted)_55%,var(--surface))] @max-[720px]:px-4",
        !first && "border-t border-border-subtle",
      )}
    >
      <span className="flex size-5 items-center justify-center" aria-hidden="true">
        {item.logo}
      </span>
      <span className="min-w-0">
        <span className="flex items-baseline gap-2">
          <button
            type="button"
            onClick={onOpen}
            className="rounded font-[family-name:var(--font-display)] text-xs leading-[13.2px] font-medium tracking-[-0.36px] whitespace-nowrap text-foreground outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-outline)]"
          >
            {item.name}
          </button>
          <span className="text-xs leading-[16.8px] tracking-[-0.12px] text-muted @max-[720px]:hidden">
            {item.category}
          </span>
        </span>
        <span className="block truncate text-xs leading-[16.8px] tracking-[-0.12px] text-secondary @max-[720px]:hidden">
          <bdi dir="ltr">{item.description}</bdi>
        </span>
      </span>
      <span className="flex items-center gap-1">
        {item.connected ? (
          <>
            <button
              type="button"
              onClick={onOpen}
              className="flex h-8 shrink-0 items-center gap-2 rounded-xl border border-transparent px-3 text-[13px] leading-[18.2px] font-medium tracking-[-0.13px] text-secondary transition-colors duration-150 outline-none hover:bg-surface-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-[var(--focus-outline)] @max-[720px]:hidden"
            >
              <Settings size={16} strokeWidth={1.5} aria-hidden="true" />
              <span>{labels.configure}</span>
            </button>
            <ConnectedBadge labels={labels} />
          </>
        ) : (
          <ConnectButton labels={labels} connecting={connecting} onConnect={onConnect} />
        )}
      </span>
    </motion.li>
  );
}

export function SearchField({
  labels,
  query,
  onQuery,
}: {
  labels: IntegrationsLabels;
  query: string;
  onQuery: (value: string) => void;
}) {
  return (
          <div className="w-[260px] shrink-0 @max-[720px]:w-full">
            <label htmlFor="integrations-search" className="sr-only">
              {labels.searchLabel}
            </label>
            <div className="flex h-[34px] items-center gap-2 rounded-[14px] border border-border-strong bg-surface ps-3 pe-1 transition-shadow duration-150 focus-within:shadow-[0_0_0_1px_color-mix(in_oklab,var(--accent)_85%,transparent)]">
              <Search size={18} strokeWidth={1.5} className="shrink-0 text-muted" aria-hidden="true" />
              <input
                id="integrations-search"
                type="text"
                value={query}
                placeholder={labels.searchPlaceholder}
                onChange={(e) => onQuery(e.target.value)}
                className="min-w-0 flex-1 bg-transparent text-sm leading-[19.6px] tracking-[-0.14px] text-foreground outline-none placeholder:text-muted @max-[720px]:text-base @max-[720px]:leading-[22.4px]"
              />
              <button
                type="button"
                aria-label={labels.clearSearch}
                tabIndex={query ? 0 : -1}
                onClick={() => onQuery("")}
                className={cn(
                  "flex size-8 shrink-0 items-center justify-center rounded-xl text-secondary transition-opacity duration-150 outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-[var(--focus-outline)]",
                  query ? "opacity-100" : "pointer-events-none opacity-0",
                )}
              >
                <X size={16} strokeWidth={1.5} aria-hidden="true" />
              </button>
            </div>
          </div>
  );
}
