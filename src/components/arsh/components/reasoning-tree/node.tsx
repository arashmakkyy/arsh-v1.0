"use client";

import * as Tooltip from "@radix-ui/react-tooltip";
import { Check } from "lucide-react";
import { animate, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { motionTokens } from "../../lib/motion-tokens";
import type { Fate, TreeNode } from "./search";
import { fill, type ReasoningTreeLabels } from "./types";

export function fateText(fate: Fate, score: number, labels: ReasoningTreeLabels): string {
  if (fate === "hidden" || fate === "proposed") return labels.notScored;
  const name =
    fate === "scored"
      ? labels.scored
      : fate === "kept"
        ? labels.kept
        : fate === "pruned"
          ? labels.pruned
          : fate === "path"
            ? labels.bestPath
            : labels.answer;
  return `${fill(labels.score, { score: score.toFixed(2) })} · ${name}`;
}

function RollingScore({ score, active }: { score: number; active: boolean }) {
  const reduced = useReducedMotion();
  const [value, setValue] = useState(0);
  const started = useRef(false);
  useEffect(() => {
    if (!active || started.current) return;
    started.current = true;
    if (reduced) {
      setValue(score);
      return;
    }
    const controls = animate(0, score, {
      duration: 0.64,
      ease: [...motionTokens.ease.standard],
      onUpdate: setValue,
    });
    return () => controls.stop();
  }, [active, reduced, score]);
  return (
    <span aria-hidden="true" className="w-7 shrink-0 text-end text-xs tabular-nums text-muted">
      <bdi dir="ltr">{value.toFixed(2)}</bdi>
    </span>
  );
}

export interface ThoughtNodeProps {
  node: TreeNode;
  fate: Fate;
  labels: ReasoningTreeLabels;
  tabIndex: number;
  narrow: boolean;
  finished: boolean;
  onFocus: (id: string) => void;
  onKeyDown: (event: KeyboardEvent, id: string) => void;
  registerRef: (id: string, el: HTMLDivElement | null) => void;
}

export function ThoughtNode({
  node,
  fate,
  labels,
  tabIndex,
  narrow,
  finished,
  onFocus,
  onKeyDown,
  registerRef,
}: ThoughtNodeProps) {
  const scored = fate !== "hidden" && fate !== "proposed";
  const pruned = fate === "pruned";
  const answer = fate === "answer";
  const accentBorder =
    fate === "path" || answer || (finished && fate === "kept" && node.depth === 1);
  const barColor = answer
    ? "var(--success)"
    : fate === "kept" || fate === "path"
      ? "var(--rt-accent-strong)"
      : "color-mix(in oklab, var(--foreground) 72%, transparent)";
  return (
    <Tooltip.Root>
      <Tooltip.Trigger asChild>
        <div
          ref={(el) => registerRef(node.id, el)}
          role="treeitem"
          aria-level={node.depth + 1}
          aria-posinset={node.indexInParent + 1}
          aria-setsize={node.siblingCount}
          aria-label={`${node.text} ${fateText(fate, node.score, labels)}.`}
          tabIndex={tabIndex}
          onFocus={() => onFocus(node.id)}
          onKeyDown={(event) => onKeyDown(event, node.id)}
          className={`h-full w-full cursor-default rounded-[12px] border bg-surface pt-2 outline-none transition-[opacity,border-color,background-color] duration-500 focus-visible:ring-2 focus-visible:ring-[var(--rt-accent-strong)] focus-visible:ring-offset-1 ${narrow ? "px-[11px]" : "px-[13px]"}`}
          style={{
            opacity: fate === "hidden" ? 0 : pruned ? 0.4 : 1,
            pointerEvents: fate === "hidden" ? "none" : "auto",
            borderColor: answer
              ? "color-mix(in oklab, var(--success) 55%, transparent)"
              : accentBorder
                ? "color-mix(in oklab, var(--rt-accent-strong) 65%, transparent)"
                : "var(--border)",
            backgroundColor: answer
              ? "color-mix(in oklab, var(--success) 9%, var(--surface))"
              : "var(--surface)",
          }}
        >
          <div className="flex items-center gap-1.5">
            <span className="min-w-0 flex-1 truncate text-xs leading-4 font-medium text-foreground">
              <bdi>{node.label}</bdi>
            </span>
            {answer ? <Check aria-hidden="true" className="size-3.5 shrink-0 text-[var(--success)]" /> : null}
            {narrow ? <RollingScore score={node.score} active={scored} /> : null}
          </div>
          <div className="mt-[9px] flex items-center gap-2">
            <div
              className={`relative min-w-0 flex-1 overflow-hidden rounded-full bg-border-subtle ${narrow ? "h-[2px]" : "h-[3px]"}`}
            >
              <div
                className="absolute inset-y-0 start-0 rounded-full transition-[width,background-color] duration-[640ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
                style={{ width: scored ? `${node.score * 100}%` : "0%", backgroundColor: barColor }}
              />
            </div>
            {narrow ? null : <RollingScore score={node.score} active={scored} />}
          </div>
        </div>
      </Tooltip.Trigger>
      <Tooltip.Portal>
        <Tooltip.Content
          side="top"
          align="end"
          sideOffset={8}
          collisionPadding={12}
          className="z-50 max-w-[264px] rounded-[12px] bg-foreground px-3 py-2.5 text-xs leading-[1.45] text-surface shadow-floating"
        >
          <bdi>{node.text}</bdi>
          <div className="mt-1 text-surface/60">
            <bdi dir="ltr">{fateText(fate, node.score, labels)}</bdi>
          </div>
        </Tooltip.Content>
      </Tooltip.Portal>
    </Tooltip.Root>
  );
}
