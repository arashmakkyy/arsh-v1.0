import { GitPullRequestArrow } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";
import { buildStates, type GraphRow } from "./layout";
import { StrategyControl } from "./parts";
import { GraphStage, ROW_H } from "./stage";
import { DEFAULT_BRANCHES, DEFAULT_COMMITS, DEFAULT_PULL_REQUEST } from "./sample-data";
import { DEFAULT_LABELS, type BranchGraphProps, type BranchGraphStrategy } from "./types";
import { useBranchGraph } from "./use-branch-graph";


const ALL_STRATEGIES: BranchGraphStrategy[] = ["open", "merge", "rebase", "squash"];
const AUTOPLAY_ORDER: BranchGraphStrategy[] = ["open", "rebase", "merge", "squash"];

export function BranchGraph(props: BranchGraphProps) {
  const commits = props.commits ?? DEFAULT_COMMITS;
  const branches = props.branches ?? DEFAULT_BRANCHES;
  const pullRequest = props.pullRequest ?? DEFAULT_PULL_REQUEST;
  const strategies = props.strategies ?? ALL_STRATEGIES;
  const labels = { ...DEFAULT_LABELS, ...props.labels };
  const reduced = useReducedMotion() ?? false;
  const controlled = props.strategy !== undefined;
  const [internal, setInternal] = useState<BranchGraphStrategy>(props.defaultStrategy ?? "open");
  const strategy = props.strategy ?? internal;
  const [inspected, setInspected] = useState<string | null>(null);
  const [pinned, setPinned] = useState<string | null>(null);
  const [hovering, setHovering] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const autoplayRef = useRef(props.autoplay ?? true);
  const rootRef = useRef<HTMLElement>(null);
  const [width, setWidth] = useState(904);
  const [rtl, setRtl] = useState(false);

  const states = useMemo(
    () => buildStates(commits, branches, pullRequest, labels),
    // labels identity changes per render; its strings are the real input.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [commits, branches, pullRequest, JSON.stringify(labels)],
  );
  const { poses, stageRows, display } = useBranchGraph(states, strategy, {
    speed: props.speed ?? 1,
    reduced,
  });
  const rows = states[strategy].rows;
  const activeId = inspected ?? pinned;
  const activeRow = activeId ? rows.find((r) => r.commit.id === activeId) : undefined;

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const update = () => {
      setWidth(el.clientWidth);
      setRtl(getComputedStyle(el).direction === "rtl");
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const pick = (next: BranchGraphStrategy, byUser: boolean) => {
    if (byUser) {
      autoplayRef.current = false;
      setAnnouncement(states[next].summary);
    }
    if (!controlled) setInternal(next);
    props.onStrategyChange?.(next);
  };

  useEffect(() => {
    if (controlled || reduced || props.paused || hovering || strategies.length < 2) return;
    if (!autoplayRef.current) return;
    const timer = setTimeout(() => {
      if (!autoplayRef.current) return;
      const order = AUTOPLAY_ORDER.filter((s) => strategies.includes(s));
      const next = order[(order.indexOf(strategy) + 1) % order.length];
      if (next) pick(next, false);
    }, 3400 / (props.speed && props.speed > 0 ? props.speed : 1));
    return () => clearTimeout(timer);
    // pick is stable enough for the autoplay tick.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [strategy, controlled, reduced, props.paused, hovering, strategies, props.speed]);

  const compact = width < 600;
  const stageH = stageRows * ROW_H + 12;
  const title = props.title ?? pullRequest.title;
  const ariaLabel =
    props.label ?? `${title} #${pullRequest.number}: ${branches.map((b) => b.name).join(", ")}`;
  const optionName = (row: GraphRow) => {
    const c = row.commit;
    const tags = row.tags.length
      ? ` ${row.tags.join(` ${labels.and} `)} ${labels.pointsHere}.`
      : "";
    return `${c.message}. ${row.hash} ${labels.by} ${c.author.name}, ${c.date}. ${c.additions ?? 0} ${labels.additions}, ${c.deletions ?? 0} ${labels.deletions}, ${c.files ?? 0} ${labels.files}.${tags}`;
  };
  const onListKeyDown = (event: React.KeyboardEvent) => {
    autoplayRef.current = false;
    const index = rows.findIndex((r) => r.commit.id === activeId);
    let next: number | null = null;
    if (event.key === "ArrowDown") next = Math.min(rows.length - 1, index + 1);
    else if (event.key === "ArrowUp") next = Math.max(0, index - 1);
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = rows.length - 1;
    else if (event.key === "Escape") {
      setInspected(null);
      setPinned(null);
      return;
    }
    if (next === null) return;
    event.preventDefault();
    setInspected(rows[next]?.commit.id ?? null);
  };

  return (
    <section
      ref={rootRef}
      aria-label={ariaLabel}
      className={`relative flex w-full flex-col gap-2 text-foreground ${
        compact ? "bg-transparent p-0" : "rounded-[24px] border border-border-subtle bg-surface p-2"
      } ${props.className ?? ""}`}
      style={{ fontFamily: "var(--font-body)", ...props.style }}
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => {
        setHovering(false);
        setInspected(null);
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 py-1 pe-1 ps-4 max-[600px]:ps-0 max-[600px]:pe-0">
        {title ? (
          <div className="flex items-center gap-2">
            <GitPullRequestArrow aria-hidden size={16} className="flex-none text-muted" />
            <span className="text-sm font-medium leading-5">
              <bdi>{title}</bdi>
            </span>
            <span dir="ltr" className="text-[13px] leading-5 text-muted">
              #{pullRequest.number}
            </span>
          </div>
        ) : (
          <span />
        )}
        {strategies.length > 1 ? (
          <StrategyControl
            strategies={strategies}
            value={strategy}
            labels={labels}
            reduced={reduced}
            onPick={(next) => pick(next, true)}
          />
        ) : null}
      </div>

      <div
        role="listbox"
        aria-label={ariaLabel}
        aria-activedescendant={activeId ? `branch-graph-option-${activeId}` : undefined}
        tabIndex={0}
        onKeyDown={onListKeyDown}
        onClick={() => setPinned(null)}
        className={`relative outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
          compact
            ? "bg-transparent"
            : "rounded-2xl border border-border-subtle bg-[color-mix(in_oklab,var(--foreground)_1%,var(--surface))]"
        }`}
        style={{ height: stageH }}
      >
        {rows.map((row) => (
          <div
            key={row.commit.id}
            id={`branch-graph-option-${row.commit.id}`}
            role="option"
            aria-selected={row.commit.id === activeId}
            aria-label={optionName(row)}
            className="sr-only"
          />
        ))}
        <GraphStage
          display={display}
          poses={poses}
          branches={branches}
          accent={props.accent}
          labels={labels}
          width={width}
          rtl={rtl}
          compact={compact}
          stageH={stageH}
          strategy={strategy}
          activeId={activeId}
          activeRow={activeRow}
          reduced={reduced}
          onInspect={setInspected}
          onTap={(id) => {
            autoplayRef.current = false;
            setPinned(pinned === id ? null : id);
            setInspected(id);
          }}
        />
      </div>

      <div className="px-4 pb-2 pt-[5px] max-[600px]:px-0">
        <AnimatePresence mode="wait" initial={false}>
          <motion.p
            key={strategy}
            initial={{ opacity: 0, y: 3 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -3 }}
            transition={pickTransition(reduced, { duration: motionTokens.duration.standard })}
            className="text-[13px] leading-[19px] text-secondary"
          >
            <bdi>{states[strategy].summary}</bdi>
          </motion.p>
        </AnimatePresence>
      </div>
      <div aria-live="polite" className="sr-only">
        {announcement}
      </div>
    </section>
  );
}
