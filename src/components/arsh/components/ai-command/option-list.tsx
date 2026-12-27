"use client";

import { useLayoutEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { cn } from "./cn";
import { offsetWithin, optionDomId, revealOption } from "./rows";
import type { CommandRow, RowGroup } from "./rows";

export interface OptionListProps {
  idPrefix: string;
  listId: string;
  label: string;
  groups: RowGroup[];
  activeKey: string | null;
  listKey: string;
  reduced: boolean;
  onActivate: (key: string) => void;
  onChoose: (row: CommandRow) => void;
  renderRow: (row: CommandRow, active: boolean) => ReactNode;
}

interface HighlightBox {
  top: number;
  height: number;
  opacity: number;
  instant: boolean;
}

const HIGHLIGHT_MOTION =
  "transform 150ms cubic-bezier(0.22, 1, 0.36, 1), height 150ms cubic-bezier(0.22, 1, 0.36, 1), opacity 100ms cubic-bezier(0.22, 1, 0.36, 1), background-color 100ms cubic-bezier(0.22, 1, 0.36, 1)";

/** A listbox whose single surface highlight glides between rows and jumps on list changes. */
export function OptionList({
  idPrefix,
  listId,
  label,
  groups,
  activeKey,
  listKey,
  reduced,
  onActivate,
  onChoose,
  renderRow,
}: OptionListProps) {
  const listRef = useRef<HTMLDivElement>(null);
  const rowRefs = useRef(new Map<string, HTMLDivElement>());
  const lastListKey = useRef<string | null>(null);
  const lastActive = useRef<string | null>(null);
  const lastPointer = useRef({ x: -1, y: -1 });
  const [box, setBox] = useState<HighlightBox>({ top: 0, height: 0, opacity: 0, instant: true });

  useLayoutEffect(() => {
    const container = listRef.current;
    const node = activeKey ? rowRefs.current.get(activeKey) : undefined;
    const listChanged = lastListKey.current !== listKey;
    const instant = reduced || listChanged;
    lastListKey.current = listKey;
    if (!container || !node) {
      lastActive.current = activeKey;
      setBox((prev) => (prev.height === 0 ? prev : { ...prev, height: 0, opacity: 0, instant: true }));
      return;
    }
    const top = offsetWithin(node, container);
    const height = node.offsetHeight;
    if (lastActive.current !== activeKey) revealOption(container, node);
    lastActive.current = activeKey;
    setBox((prev) =>
      prev.top === top && prev.height === height && prev.opacity === 1 && prev.instant === instant
        ? prev
        : { top, height, opacity: 1, instant },
    );
  });

  return (
    <div ref={listRef} id={listId} role="listbox" aria-label={label} className="group relative outline-none">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-0 rounded-[12px] bg-surface-muted transition-[transform,height,opacity,background-color] ease-standard group-has-[:active]:bg-[color-mix(in_oklab,var(--surface-muted),var(--foreground)_5%)]"
        style={{
          transform: `translateY(${box.top}px)`,
          height: box.height,
          opacity: box.opacity,
          transition: box.instant ? "none" : HIGHLIGHT_MOTION,
        }}
      />
      {groups.map((group, groupIndex) => (
        <div
          key={group.id}
          role="group"
          aria-label={group.label}
          className={cn(groupIndex > 0 && "mt-1")}
        >
          {group.label ? (
            <div
              aria-hidden="true"
              className="flex h-8 items-end whitespace-nowrap px-3 pb-1.5 text-xs font-normal leading-[1.4] text-muted"
            >
              {group.label}
            </div>
          ) : null}
          {group.rows.map((row) => {
            const active = row.key === activeKey;
            const domKey = optionDomId(row.key);
            return (
              <div
                key={row.key}
                ref={(node) => {
                  if (node) rowRefs.current.set(row.key, node);
                  else rowRefs.current.delete(row.key);
                }}
                id={`${idPrefix}-${domKey}`}
                role="option"
                aria-selected={active}
                data-key={row.key}
                data-active={active ? "" : undefined}
                data-status={row.kind === "action" ? row.actionState ?? "idle" : undefined}
                tabIndex={-1}
                onMouseDown={(event) => event.preventDefault()}
                onPointerMove={(event) => {
                  if (event.pointerType !== "mouse") return;
                  if (event.clientX === lastPointer.current.x && event.clientY === lastPointer.current.y) return;
                  lastPointer.current = { x: event.clientX, y: event.clientY };
                  if (!active) onActivate(row.key);
                }}
                onClick={() => onChoose(row)}
                className="relative z-[1] flex h-10 cursor-pointer select-none items-center rounded-[12px] px-3 text-[13px] leading-[1.4] tracking-[-0.01em] text-foreground outline-none"
              >
                {renderRow(row, active)}
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}
