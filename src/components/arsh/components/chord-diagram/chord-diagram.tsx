import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";
import { computeLayout } from "./geometry";
import { CategoryLegend, GroupTip, HiddenMatrix, LegendRows, RibbonTip, seriesVar } from "./parts";
import { ChordRing } from "./ring";
import type { ChordDiagramProps, ChordGroup } from "./types";
import { useChordLayout, useFigureWidth } from "./use-chord";

export function ChordDiagram(props: ChordDiagramProps) {
  const {
    groups,
    matrix,
    label,
    categories,
    formatValue,
    size = 380,
    legend = true,
    emptyLabel = "No flows yet",
    className,
  } = props;
  const format = formatValue ?? ((v: number) => v.toLocaleString());
  const count = groups.length;
  const target = useMemo(() => computeLayout(matrix, count), [matrix, count]);
  const { displayed, reveal, reduced } = useChordLayout(target, count);
  const { ref: figureRef, width: figWidth } = useFigureWidth(size);
  const ring = Math.max(200, Math.min(size, figWidth || size));
  const c = ring / 2;

  const [internalActive, setInternalActive] = useState<string | null>(props.defaultActive ?? null);
  const activeId = props.active !== undefined ? props.active : internalActive;
  const [pinned, setPinned] = useState<string | null>(null);
  const [pair, setPair] = useState<[number, number] | null>(null);
  const [focusIndex, setFocusIndex] = useState(0);
  const activeIndex = activeId ? groups.findIndex((g) => g.id === activeId) : -1;
  const isolating = activeIndex >= 0 || pair !== null;
  const flow = (i: number, j: number) => Math.max(0, matrix[i]?.[j] ?? 0);

  const setActive = (id: string | null) => {
    if (props.active === undefined) setInternalActive(id);
    props.onActiveChange?.(id);
  };
  const isolate = (id: string | null) => {
    if (pinned && id !== pinned) return;
    setPair(null);
    setActive(id);
  };
  const toggle = (id: string) => {
    if (pinned === id) {
      setPinned(null);
      setActive(null);
    } else {
      setPinned(id);
      setPair(null);
      setActive(id);
    }
  };
  const colorOf = (group: ChordGroup, index: number) => {
    const catIndex = categories?.findIndex((cat) => cat.id === group.category) ?? -1;
    return seriesVar(catIndex >= 0 ? catIndex : index);
  };
  const pairs = useMemo(() => {
    const list: Array<[number, number]> = [];
    for (let i = 0; i < count; i++)
      for (let j = i + 1; j < count; j++)
        if (Math.max(0, matrix[i]?.[j] ?? 0) + Math.max(0, matrix[j]?.[i] ?? 0) > 0)
          list.push([i, j]);
    return list;
  }, [matrix, count]);

  const onKeyDown = (event: React.KeyboardEvent) => {
    const rtl = figureRef.current?.closest('[dir="rtl"]') !== null;
    const step = (dir: number) => {
      const next = (focusIndex + dir + count) % count;
      setFocusIndex(next);
      setPinned(null);
      setPair(null);
      setActive(groups[next]!.id);
    };
    if (event.key === "ArrowRight") step(rtl ? -1 : 1);
    else if (event.key === "ArrowLeft") step(rtl ? 1 : -1);
    else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      const mine = pairs
        .filter(([i, j]) => i === focusIndex || j === focusIndex)
        .sort((a, b) => flow(b[0], b[1]) + flow(b[1], b[0]) - flow(a[0], a[1]) - flow(a[1], a[0]));
      if (mine.length === 0) return;
      const at = pair ? mine.findIndex(([i, j]) => i === pair[0] && j === pair[1]) : -1;
      setPair(mine[(at + (event.key === "ArrowDown" ? 1 : -1) + mine.length) % mine.length]!);
    } else if (event.key === "Enter" || event.key === " ") toggle(groups[focusIndex]!.id);
    else if (event.key === "Escape") {
      if (pair) setPair(null);
      else {
        setPinned(null);
        setActive(null);
      }
    } else return;
    event.preventDefault();
  };

  const midOf = (i: number) => (displayed.arcs[i]!.start + displayed.arcs[i]!.end) / 2;
  const tipAngle = pair ? (midOf(pair[0]) + midOf(pair[1])) / 2 : activeIndex >= 0 ? midOf(activeIndex) : 0;
  const tipLeft = Math.min(Math.max(8, c - Math.cos(tipAngle) * ring * 0.1 - 85), Math.max(8, ring - 178));
  const tipTop = ring * 0.155;
  const mostWith = (i: number) => {
    let best = -1;
    let bestValue = 0;
    for (let j = 0; j < count; j++) {
      if (j === i) continue;
      const value = flow(i, j) + flow(j, i);
      if (value > bestValue) {
        bestValue = value;
        best = j;
      }
    }
    return best >= 0 ? groups[best]!.label : null;
  };
  const tipPair = pair
    ? flow(pair[0], pair[1]) >= flow(pair[1], pair[0])
      ? pair
      : ([pair[1], pair[0]] as [number, number])
    : null;

  return (
    <figure ref={figureRef} className={`@container w-full min-w-0 ${className ?? ""}`}>
      <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-5">
        <div className="relative aspect-square shrink-0" style={{ width: `min(${ring}px, 100%)` }}>
          <div
            role="group"
            tabIndex={0}
            aria-label={label}
            aria-describedby="chord-diagram-keys"
            onKeyDown={onKeyDown}
            onMouseLeave={() => {
              setPair(null);
              if (!pinned) setActive(null);
            }}
            className="rounded-full outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
          >
            <ChordRing
              groups={groups}
              displayed={displayed}
              pairs={pairs}
              ring={ring}
              reveal={reveal}
              activeIndex={activeIndex}
              pair={pair}
              colorOf={colorOf}
              winnerOf={(i, j) => (flow(i, j) >= flow(j, i) ? i : j)}
              onPair={setPair}
              onGroup={(i) => {
                setFocusIndex(i);
                isolate(groups[i]!.id);
              }}
              onToggle={(i) => toggle(groups[i]!.id)}
            />
          </div>
          {target.total === 0 ? (
            <p className="absolute inset-0 grid place-items-center text-sm text-muted">{emptyLabel}</p>
          ) : null}
          <AnimatePresence>
            {isolating && target.total > 0 ? (
              <motion.div
                key="tip"
                initial={{ opacity: 0, scale: 0.96, left: tipLeft, top: tipTop }}
                animate={{ opacity: 1, scale: 1, left: tipLeft, top: tipTop }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={pickTransition(reduced, motionTokens.spring.responsive)}
                className="pointer-events-none absolute z-10 w-max min-w-[170px] max-w-[260px] rounded-[14px] border border-border bg-surface px-3 py-2.5 shadow-[0_16px_36px_-10px_oklch(0%_0_0/0.16),0_2px_6px_-2px_oklch(0%_0_0/0.05)]"
              >
                {tipPair ? (
                  <RibbonTip
                    fromLabel={groups[tipPair[0]]!.label}
                    toLabel={groups[tipPair[1]]!.label}
                    forward={format(flow(tipPair[0], tipPair[1]))}
                    backward={format(flow(tipPair[1], tipPair[0]))}
                    share={`${Math.round(((flow(tipPair[0], tipPair[1]) + flow(tipPair[1], tipPair[0])) / target.total) * 100)}%`}
                  />
                ) : (
                  <GroupTip
                    label={groups[activeIndex]!.label}
                    sent={format(target.sent[activeIndex] ?? 0)}
                    received={format(target.received[activeIndex] ?? 0)}
                    mostWith={mostWith(activeIndex)}
                  />
                )}
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>
        {legend ? (
          <LegendRows
            groups={groups}
            sent={target.sent}
            colorOf={colorOf}
            activeId={activeId}
            format={format}
            onIsolate={isolate}
            onToggle={toggle}
          />
        ) : null}
        {categories ? <CategoryLegend categories={categories} /> : null}
      </div>
      <p id="chord-diagram-keys" className="sr-only">
        Use the left and right arrow keys to move between groups, up and down to walk ribbons,
        Enter to keep a group isolated, and Escape to step back.
      </p>
      <p aria-live="polite" className="sr-only">
        {pair
          ? `${groups[pair[0]]!.label} to ${groups[pair[1]]!.label} ${format(flow(pair[0], pair[1]))}, ${groups[pair[1]]!.label} to ${groups[pair[0]]!.label} ${format(flow(pair[1], pair[0]))}`
          : activeIndex >= 0
            ? `${groups[activeIndex]!.label}: sent ${format(target.sent[activeIndex] ?? 0)}, received ${format(target.received[activeIndex] ?? 0)}`
            : ""}
      </p>
      <HiddenMatrix groups={groups} matrix={matrix} label={label} format={format} />
    </figure>
  );
}
