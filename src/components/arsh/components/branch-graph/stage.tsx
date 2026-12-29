import { GitMerge } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";
import { branchColor, type GraphRow } from "./layout";
import { AuthorAvatar, BranchTag, CommitCard } from "./parts";
import type { BranchGraphBranch, BranchGraphLabels } from "./types";
import type { RowPose } from "./use-branch-graph";

export const ROW_H = 44;

export interface StageProps {
  display: GraphRow[];
  poses: Map<string, RowPose>;
  branches: BranchGraphBranch[];
  accent?: string;
  labels: BranchGraphLabels;
  width: number;
  rtl: boolean;
  compact: boolean;
  stageH: number;
  strategy: string;
  activeId: string | null;
  activeRow?: GraphRow;
  reduced: boolean;
  onInspect: (id: string) => void;
  onTap: (id: string) => void;
}

export function GraphStage(props: StageProps) {
  const { display, poses, branches, labels, width, compact, stageH, activeRow } = props;
  const laneX = (lane: number) =>
    props.rtl ? width - (compact ? 16 : 24) - 23 - lane * 18 : 23 + lane * 18;
  const rowById = new Map(display.map((r) => [r.commit.id, r]));
  const point = (id: string) => {
    const pose = poses.get(id);
    const row = rowById.get(id);
    if (!pose || !row) return null;
    return { x: laneX(pose.lane), y: 6 + pose.row * ROW_H + ROW_H / 2, pose, row };
  };
  return (
    <>
<svg aria-hidden className="absolute inset-0" width="100%" height={stageH}>
  {display.flatMap((row) =>
    row.parents.map((parent) => {
      const child = point(row.commit.id);
      const par = point(parent.id);
      if (!child || !par) return null;
      const dimmed = activeRow && activeRow.colorBranch !== row.colorBranch;
      const dy = par.y - child.y;
      const bend = `C ${child.x} ${child.y + dy * 0.55}, ${par.x} ${par.y - dy * 0.55}, ${par.x} ${par.y}`;
      const d =
        Math.abs(child.x - par.x) < 0.5
          ? `M ${child.x} ${child.y} L ${par.x} ${par.y}`
          : `M ${child.x} ${child.y} ${bend}`;
      return (
        <path
          key={`${row.commit.id}-${parent.id}`}
          d={d}
          fill="none"
          stroke={branchColor(branches, row.colorBranch, props.accent)}
          strokeWidth={2}
          strokeLinecap="round"
          opacity={Math.min(child.pose.opacity, par.pose.opacity) * (dimmed ? 0.3 : 1)}
        />
      );
    }),
  )}
  {display.map((row) => {
    const p = point(row.commit.id);
    if (!p) return null;
    const color = branchColor(branches, row.colorBranch, props.accent);
    const dimmed = activeRow && activeRow.colorBranch !== row.colorBranch;
    return (
      <g key={row.commit.id} opacity={p.pose.opacity * (dimmed ? 0.3 : 1)}>
        <circle cx={p.x} cy={p.y} r={8} fill={compact ? "var(--background)" : "color-mix(in oklab, var(--foreground) 1%, var(--surface))"} />
        {row.merge ? (
          <circle cx={p.x} cy={p.y} r={4.5} fill="var(--surface)" stroke={color} strokeWidth={2} />
        ) : (
          <circle cx={p.x} cy={p.y} r={4.5} fill={color} />
        )}
      </g>
    );
  })}
</svg>

<div aria-hidden className="absolute inset-0">
  {display.map((row) => {
    const pose = poses.get(row.commit.id);
    if (!pose) return null;
    const c = row.commit;
    const dimmed = activeRow && activeRow.colorBranch !== row.colorBranch;
    const rewriting = props.strategy === "rebase" && pose.progress > 0.55 && pose.progress < 1;
    const shownHash =
      props.strategy === "rebase" && pose.progress <= 0.55 ? c.hash : row.hash;
    return (
      <div
        key={row.commit.id}
        onMouseEnter={() => props.onInspect(c.id)}
        onClick={(event) => {
          event.stopPropagation();
          props.onTap(c.id);
        }}
        className={`absolute flex items-center gap-3 rounded-[14px] pe-3 ps-[72px] ${
          props.activeId === c.id ? "bg-surface-muted" : ""
        } ${pose.lift > 0.05 ? "shadow-[0_10px_28px_-12px_rgb(0_0_0/0.28)]" : ""}`}
        style={{
          top: 6 + pose.row * ROW_H,
          height: ROW_H,
          insetInline: 4,
          opacity: pose.opacity * (dimmed ? 0.35 : 1),
          transform: `scale(${pose.scale})`,
          background:
            pose.lift > 0.05
              ? `color-mix(in oklab, var(--surface) ${Math.round(pose.lift * 100)}%, transparent)`
              : undefined,
          zIndex: pose.lift > 0.05 ? 3 : 1,
        }}
      >
        <span className="flex min-w-0 flex-1 items-center gap-2">
          {row.merge ? (
            <GitMerge aria-hidden size={14} className="flex-none text-muted" />
          ) : null}
          <span className="truncate text-[13px] leading-[19px]">
            <bdi>{c.message}</bdi>
          </span>
          {row.tags.length ? (
            <span className="ms-auto flex flex-none gap-1 ps-2">
              {row.tags.map((tag) => (
                <BranchTag
                  key={tag}
                  name={tag}
                  color={branchColor(branches, tag, props.accent)}
                />
              ))}
            </span>
          ) : null}
        </span>
        {width >= 560 ? <AuthorAvatar author={c.author} /> : null}
        {width >= 400 ? (
          <span
            dir="ltr"
            className="w-16 flex-none font-mono text-xs leading-none"
            style={{ color: rewriting ? "var(--accent)" : "var(--text-muted)" }}
          >
            {shownHash}
          </span>
        ) : null}
        {width >= 720 ? (
          <span className="w-[88px] flex-none text-end text-xs leading-none text-muted">
            <bdi>{c.date}</bdi>
          </span>
        ) : null}
      </div>
    );
  })}
</div>

<AnimatePresence>
  {activeRow ? (
    <motion.div
      key={activeRow.commit.id}
      aria-hidden
      initial={{ opacity: 0, y: 4, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 2, scale: 0.99 }}
      transition={pickTransition(props.reduced, motionTokens.spring.responsive)}
      className="absolute z-10"
      style={{
        insetInlineStart: compact ? 64 : 73,
        top: (() => {
          const pose = poses.get(activeRow.commit.id);
          const rowTop = 6 + (pose?.row ?? 0) * ROW_H;
          return rowTop + ROW_H + 166 > stageH + 48
            ? Math.max(4, rowTop - 160)
            : rowTop + ROW_H + 6;
        })(),
      }}
    >
      <CommitCard row={activeRow} labels={labels} />
    </motion.div>
  ) : null}
</AnimatePresence>
    </>
  );
}
