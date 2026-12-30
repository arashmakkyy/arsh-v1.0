import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Box, Check, GitBranch, Inbox, RotateCw, User } from "lucide-react";
import { cn } from "./cn";
import { motionTokens, pickTransition } from "./motion";
import { AvatarOrb, DigitCounter, Latin, Shimmer, TeamIcon } from "./parts";
import type { HeroAuroraTeam } from "./types";
import type { RowIssue } from "./use-hero-aurora";

const NAV = [
  { label: "Inbox", Icon: Inbox, count: "4" },
  { label: "My issues", Icon: User },
  { label: "Triage", Icon: GitBranch, active: true },
  { label: "Cycles", Icon: RotateCw },
  { label: "Projects", Icon: Box },
] as const;

/** Workspace mark: filled dark sail, gray sail and a hull bar. */
function SailMark() {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className="size-[18px] shrink-0 fill-current">
      <path d="M11 2.5 11 16 3.2 16Z" />
      <path d="M13.2 6.5 13.2 16 20 16Z" opacity="0.45" />
      <rect x="2" y="18.6" width="20" height="3" rx="1.5" opacity="0.75" />
    </svg>
  );
}

function Sidebar({
  workspace,
  teams,
  routingCount,
}: {
  workspace: string;
  teams: readonly HeroAuroraTeam[];
  routingCount: number;
}) {
  return (
    <aside className="hidden border-e border-[oklch(0.93_0.008_290)] bg-[oklch(0.982_0.006_300)] px-2.5 py-3.5 text-xs text-secondary @min-[620px]:block dark:border-[oklch(1_0_0/0.07)] dark:bg-[oklch(0.138_0.012_268)]">
      <div className="flex items-center gap-[9px] px-2 pt-1 pb-3.5 font-medium text-foreground">
        <SailMark />
        <Latin>{workspace}</Latin>
      </div>
      <ul className="grid gap-px">
        {NAV.map(({ label, Icon, ...rest }) => {
          const active = "active" in rest && rest.active;
          const count = "count" in rest ? rest.count : active && routingCount > 0 ? String(routingCount) : null;
          return (
            <li
              key={label}
              className={cn(
                "flex h-[30px] items-center gap-2.5 rounded-lg px-2",
                active && "bg-[oklch(0.95_0.014_290)] text-foreground dark:bg-[oklch(1_0_0/0.06)]",
              )}
            >
              <Icon aria-hidden strokeWidth={1.5} className="size-4 shrink-0" />
              <span>
                <Latin>{label}</Latin>
              </span>
              {count ? <span style={{ marginLeft: "auto" }} className="text-muted tabular-nums">{count}</span> : null}
            </li>
          );
        })}
      </ul>
      <p className="mt-[18px] px-2 text-muted">
        <Latin>Teams</Latin>
      </p>
      <ul className="mt-[6px] grid gap-px">
        {teams.map((team) => (
          <li key={team.id} className="flex h-[30px] items-center gap-2.5 rounded-lg px-2">
            <TeamIcon teamId={team.id} />
            <span className="flex-1">
              <Latin>{team.name}</Latin>
            </span>
          </li>
        ))}
      </ul>
    </aside>
  );
}

function Row({
  row,
  team,
  selected,
  interactive,
  onSelect,
}: {
  row: RowIssue;
  team: HeroAuroraTeam | undefined;
  selected: boolean;
  interactive: boolean;
  onSelect: () => void;
}) {
  const reduced = useReducedMotion();
  const inner = (
    <>
      {selected ? (
        <motion.span
          aria-hidden
          layoutId="hero-aurora-selected"
          className="absolute inset-0 rounded-[10px] bg-[oklch(0.95_0.014_290)] shadow-[inset_0_0_0_1px_oklch(0.93_0.008_290)] @max-[860px]:hidden dark:bg-[oklch(1_0_0/0.06)] dark:shadow-[inset_0_0_0_1px_oklch(1_0_0/0.07)]"
          transition={pickTransition(reduced, motionTokens.spring.smooth)}
        />
      ) : null}
      <span className="relative grid text-muted">
        <AnimatePresence initial={false} mode="popLayout">
          <motion.span
            key={row.routing ? "new" : row.id}
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: -5 }}
            transition={pickTransition(reduced, motionTokens.spring.snappy)}
          >
            <Latin>{row.routing ? "New" : row.id}</Latin>
          </motion.span>
        </AnimatePresence>
      </span>
      <span style={{ textAlign: "left" }} className="relative min-w-0 text-foreground @max-[620px]:leading-[1.35]">
        <Latin>{row.title}</Latin>
      </span>
      <span className="relative hidden text-secondary @min-[620px]:grid">
        <AnimatePresence initial={false} mode="popLayout">
          {row.routing ? (
            <motion.span
              key="routing"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <Shimmer>Routing</Shimmer>
            </motion.span>
          ) : (
            <motion.span
              key="team"
              className="flex items-center gap-[7px]"
              initial={reduced ? { opacity: 0 } : { opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={pickTransition(reduced, motionTokens.spring.snappy)}
            >
              <TeamIcon teamId={row.team} />
              <Latin>{team?.name ?? row.team}</Latin>
            </motion.span>
          )}
        </AnimatePresence>
      </span>
      <span className="relative grid">
        <AnimatePresence initial={false} mode="popLayout">
          {row.routing ? (
            <motion.span
              key="pending"
              aria-hidden
              className="size-[22px] rounded-full border border-dashed border-[oklch(0.82_0.01_290)] dark:border-[oklch(1_0_0/0.25)]"
              initial={{ opacity: 0, scale: 0.7 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.7 }}
            />
          ) : (
            <motion.span
              key="avatar"
              initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.7 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={pickTransition(reduced, motionTokens.spring.snappy)}
            >
              <AvatarOrb name={row.assignee} />
            </motion.span>
          )}
        </AnimatePresence>
      </span>
      <span className="relative hidden text-muted @min-[620px]:block">
        <Latin>{row.age}</Latin>
      </span>
    </>
  );
  const gridClass =
    "relative grid h-14 w-full grid-cols-[62px_minmax(0,1fr)_22px] items-center gap-1.5 p-2 text-start text-xs @min-[620px]:h-[42px] @min-[620px]:grid-cols-[66px_minmax(0,1fr)_96px_22px_34px] @min-[620px]:gap-3 @min-[620px]:px-3 @min-[620px]:py-0";
  return (
    <motion.li
      layout={!reduced}
      initial={reduced ? { opacity: 0 } : { opacity: 0, y: -10, filter: "blur(4px)" }}
      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      transition={pickTransition(reduced, motionTokens.spring.smooth)}
      className="relative"
    >
      {interactive ? (
        <button type="button" aria-pressed={selected} onClick={onSelect} className={gridClass}>
          {inner}
        </button>
      ) : (
        <div className={gridClass}>{inner}</div>
      )}
    </motion.li>
  );
}

export function TriageList({
  rows,
  teams,
  selectedKey,
  interactive,
  onSelect,
  routed,
}: {
  rows: RowIssue[];
  teams: readonly HeroAuroraTeam[];
  selectedKey: string | null;
  interactive: boolean;
  onSelect: (key: string) => void;
  routed: number;
}) {
  return (
    <div className="flex min-w-0 flex-col text-xs">
      <div className="flex h-12 items-center gap-3.5 border-b border-[oklch(0.93_0.008_290)] px-[18px] dark:border-[oklch(1_0_0/0.07)]">
        <span className="font-medium text-foreground">
          <Latin>Triage</Latin>
        </span>
        <span className="flex items-center gap-[7px] text-secondary">
          <Check aria-hidden strokeWidth={1.5} className="size-3.5" />
          <Latin>Auto routing</Latin>
        </span>
        <span style={{ marginLeft: "auto" }} className="flex items-center gap-[5px] text-muted">
          <DigitCounter value={routed} />
          <Latin>routed today</Latin>
        </span>
      </div>
      <ul className="relative p-1 @min-[620px]:p-1.5">
        <AnimatePresence initial={false}>
          {rows.map((row) => (
            <Row
              key={row.rowKey}
              row={row}
              team={teams.find((t) => t.id === row.team)}
              selected={row.rowKey === selectedKey}
              interactive={interactive}
              onSelect={() => onSelect(row.rowKey)}
            />
          ))}
        </AnimatePresence>
      </ul>
    </div>
  );
}

export { Sidebar };
