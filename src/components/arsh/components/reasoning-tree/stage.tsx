"use client";
import * as Tooltip from "@radix-ui/react-tooltip";
import { motion } from "motion/react";
import type { KeyboardEvent } from "react";
import { ThoughtNode } from "./node";
import { fateAt, outlineOrder, wideRows, type SearchResult } from "./search";
import { fill, type ReasoningTreeLabels } from "./types";
const COL_X = [0, 0.235, 0.5057, 0.7749];
const COL_W = [0.1895, 0.2251, 0.2251, 0.2251];
export interface StageProps {
  result: SearchResult; step: number;
  narrow: boolean; width: number;
  rtl: boolean; reduced: boolean;
  question: string; questionDetail: string;
  labels: ReasoningTreeLabels; focusId: string;
  potentialRows: number; onFocus: (id: string) => void;
  onKeyDown: (event: KeyboardEvent, id: string) => void;
  registerRef: (id: string, el: HTMLDivElement | null) => void;
}
export function Stage(props: StageProps) {
  const { result, step, narrow, width, rtl, labels } = props;
  const potential = Math.max(3, props.potentialRows);
  const wideHeight = Math.max(340, 30 + (potential - 1) * 62 + 54); const centerY = wideHeight / 2 + 16;
  const rows = wideRows(result, centerY);
  const fullOutline = outlineOrder(result);
  const outline = fullOutline.filter((node) => fateAt(result, node, step) !== "hidden");
  const outlineIndex = new Map(outline.map((node, i) => [node.id, i]));
  const stageHeight = narrow ? 62 + fullOutline.length * 50 : wideHeight;
  const stageWidth = Math.max(width - (narrow ? 32 : 40), 280);
  const nodeBox = (id: string) => {
    if (id === "question") {
      return narrow
        ? { x: 0, y: 0, w: stageWidth, h: 62, cy: 31 }
        : { x: 0, y: centerY - 42, w: COL_W[0]! * stageWidth, h: 84, cy: centerY };
    }
    const node = result.byId.get(id)!;
    if (narrow) {
      const index = outlineIndex.get(id) ?? outlineIndex.get(node.parentId ?? "") ?? 0;
      const indent = node.depth * 16;
      return { x: indent, y: 62 + index * 50 + 3, w: stageWidth - indent, h: 44, cy: 62 + index * 50 + 25 };
    }
    const cy = rows.get(id) ?? (node.parentId ? rows.get(node.parentId) : undefined) ?? centerY;
    const x = COL_X[node.depth]! * stageWidth; const w = COL_W[node.depth]! * stageWidth;
    return { x, y: cy - 27, w, h: 54, cy }; };
  const flipX = (x: number) => (rtl ? stageWidth - x : x);
  const edgePath = (parentId: string, childId: string) => {
    const parent = nodeBox(parentId); const child = nodeBox(childId);
    if (narrow) {
      const startX = flipX(parent.x + 8); const endX = flipX(child.x);
      return `M ${startX} ${parent.y + parent.h} L ${startX} ${child.cy} L ${endX} ${child.cy}`;
    }
    const x1 = flipX(parent.x + parent.w); const x2 = flipX(child.x);
    const dx = Math.abs(x2 - x1) / 2; const dir = rtl ? -1 : 1;
    return `M ${x1} ${parent.cy} C ${x1 + dir * dx} ${parent.cy}, ${x2 - dir * dx} ${child.cy}, ${x2} ${child.cy}`;
  }; const questionFate = step >= 9 ? "path" : "kept";
  return (
    <div
      role="tree"
      aria-label={fill(labels.treeLabel, { question: props.questionDetail })}
      className="relative"
      style={{ height: stageHeight }}
    >
      {!narrow &&
        [0, 1, 2, 3].map((depth) => {
          const count =
            depth === 0
              ? null
              : depth === 3
                ? fill(labels.bestOf, { total: result.proposed[2]?.length ?? 0 })
                : fill(labels.keptCount, {
                    kept: result.kept[depth - 1]?.length ?? 0,
                    total: result.proposed[depth - 1]?.length ?? 0,
                  });
          const active = step === 0 ? depth === 0 : Math.ceil(step / 3) === depth && step < 9;
          return (
            <div
              key={depth}
              aria-hidden="true"
              className="absolute top-0 flex h-[18px] items-baseline justify-between"
              style={{
                insetInlineStart: `${COL_X[depth]! * 100}%`,
                width: `${COL_W[depth]! * 100}%`,
              }}
            >
              <span
                className={`text-xs leading-[18px] font-medium transition-colors duration-300 ${active ? "text-foreground" : "text-muted"}`}
              >
                <bdi>{depth === 0 ? labels.question : fill(labels.depth, { depth })}</bdi>
              </span>
              {count ? (
                <span
                  className="text-xs leading-[18px] text-muted transition-opacity duration-500"
                  style={{ opacity: step >= depth * 3 ? 1 : 0 }}
                >
                  <bdi>{count}</bdi>
                </span>
              ) : null}
            </div>
          );
        })}
      <svg aria-hidden="true" className="absolute inset-0 h-full w-full overflow-visible">
        {result.nodes.map((node) => {
          const parentId = node.parentId ?? "question"; const fate = fateAt(result, node, step);
          const onPath =
            step >= 9 &&
            result.pathIds.includes(node.id) &&
            (parentId === "question" || result.pathIds.includes(parentId));
          return (
            <g key={node.id}>
              <path
                d={edgePath(parentId, node.id)}
                fill="none"
                stroke="var(--border-strong)"
                strokeWidth={1}
                pathLength={1}
                strokeDasharray={1}
                style={{
                  strokeDashoffset: fate === "hidden" || fate === "pruned" ? 1 : 0,
                  opacity: fate === "hidden" ? 0 : 0.75,
                  transition: props.reduced
                    ? "none"
                    : "stroke-dashoffset 600ms cubic-bezier(0.22,1,0.36,1), opacity 400ms",
                }}
              />
              {onPath ? (
                <>
                  <path
                    d={edgePath(parentId, node.id)}
                    fill="none"
                    stroke="var(--rt-accent-strong)"
                    strokeWidth={1.5}
                    pathLength={1}
                    strokeDasharray={1}
                    style={{
                      strokeDashoffset: 0,
                      transition: props.reduced
                        ? "none"
                        : `stroke-dashoffset 760ms cubic-bezier(0.22,1,0.36,1) ${(node.depth - 1) * 240}ms`,
                    }}
                    ref={(el) => {
                      if (el && !props.reduced) {
                        el.style.strokeDashoffset = "1";
                        requestAnimationFrame(() => {
                          el.style.strokeDashoffset = "0"; });
                      }
                    }}
                  />
                  {!props.reduced ? (
                    <motion.path
                      d={edgePath(parentId, node.id)}
                      fill="none"
                      stroke="color-mix(in oklab, var(--rt-accent-strong) 35%, var(--surface))"
                      strokeWidth={1.5}
                      pathLength={1}
                      strokeDasharray="0.16 0.84"
                      initial={{ strokeDashoffset: 0.16 }}
                      animate={{ strokeDashoffset: -0.84 }}
                      transition={{ duration: 0.76, delay: (node.depth - 1) * 0.24, ease: [0.22, 1, 0.36, 1] }}
                    />
                  ) : null}
                </>
              ) : null}
            </g>
          );
        })}
      </svg>
      <Tooltip.Root>
        <Tooltip.Trigger asChild>
          <div
            ref={(el) => props.registerRef("question", el)}
            role="treeitem"
            aria-level={1}
            aria-posinset={1}
            aria-setsize={1}
            aria-label={`${labels.question}: ${props.questionDetail}`}
            tabIndex={props.focusId === "question" ? 0 : -1}
            onFocus={() => props.onFocus("question")}
            onKeyDown={(event) => props.onKeyDown(event, "question")}
            className={`absolute flex cursor-default rounded-[12px] border px-[13px] outline-none transition-[border-color,background-color] duration-500 focus-visible:ring-2 focus-visible:ring-[var(--rt-accent-strong)] focus-visible:ring-offset-1 ${narrow ? "items-center" : "items-center"}`}
            style={{
              insetInlineStart: narrow ? 0 : "0%",
              top: nodeBox("question").y,
              width: narrow ? "100%" : `${COL_W[0]! * 100}%`,
              height: nodeBox("question").h,
              borderColor:
                questionFate === "path"
                  ? "color-mix(in oklab, var(--rt-accent-strong) 65%, transparent)"
                  : "var(--border)",
              backgroundColor: step >= 9 ? "var(--surface)" : "var(--surface-muted)",
            }}
          >
            <span className="text-[13px] leading-5 font-medium text-foreground">
              <bdi>{props.question}</bdi>
            </span>
          </div>
        </Tooltip.Trigger>
        <Tooltip.Portal>
          <Tooltip.Content
            side="top"
            align="start"
            sideOffset={8}
            collisionPadding={12}
            className="z-50 max-w-[264px] rounded-[12px] bg-foreground px-3 py-2.5 text-xs leading-[1.45] text-surface shadow-floating"
          >
            <bdi>{props.questionDetail}</bdi>
          </Tooltip.Content>
        </Tooltip.Portal>
      </Tooltip.Root>
      {result.nodes.map((node) => {
        const box = nodeBox(node.id); const fate = fateAt(result, node, step);
        return (
          <div
            key={node.id}
            className="absolute transition-[top,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{
              insetInlineStart: narrow ? box.x : `${COL_X[node.depth]! * 100}%`,
              top: box.y,
              width: narrow ? `calc(100% - ${box.x}px)` : `${COL_W[node.depth]! * 100}%`,
              height: box.h,
              zIndex: fate === "hidden" ? 0 : 1,
            }}
          >
            <ThoughtNode
              node={node}
              fate={fate}
              labels={labels}
              narrow={narrow}
              finished={step >= 9}
              tabIndex={props.focusId === node.id && fate !== "hidden" ? 0 : -1}
              onFocus={props.onFocus}
              onKeyDown={props.onKeyDown}
              registerRef={props.registerRef}
            />
          </div>
        );
      })}
    </div>
  );
}
