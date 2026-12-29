import { motion, useReducedMotion } from "motion/react";
import { useRef, useState, type ReactNode } from "react";
import { blockLabel } from "./diff";
import type { SidePanelLabels } from "./labels";
import { motionTokens, pickTransition } from "./motion";
import type { PageBlock, PanelPage, PanelSelection } from "./types";
import { cn } from "./cn";

export const MUTED =
  "text-[color-mix(in_oklab,var(--foreground)_58%,var(--background))]";


interface PendingSelection extends PanelSelection {
  top: number;
  center: number;
}

interface Props {
  page: PanelPage;
  labels: SidePanelLabels;
  mark: ReactNode;
  tintBlockId: string | null;
  activeSelectionBlockId?: string;
  inert?: boolean;
  onAskSelection: (sel: PanelSelection) => void;
}

function BlockBody({ block }: { block: PageBlock }) {
  if (block.kind === "heading") {
    return (
      <h2 className="text-[13px] leading-[1.1] font-medium tracking-[-0.03em] text-foreground">
        {block.text}
      </h2>
    );
  }
  if (block.kind === "paragraph") {
    return (
      <p className="text-[13px] leading-[1.6] tracking-[-0.005em] text-secondary">
        {block.text}
      </p>
    );
  }
  return (
    <table
      aria-label={block.label}
      className="mt-1.5 w-full border-collapse text-[13px] leading-[1.45]"
    >
      <thead>
        <tr>
          {block.columns.map((col, i) => (
            <th
              key={col}
              scope="col"
              className={cn(
                "pb-2 pe-3 text-start text-[12px] font-normal",
                MUTED,
                i === block.columns.length - 1 && "pe-0 text-end",
              )}
            >
              {col}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {block.rows.map((row, r) => (
          <tr key={r} className="border-t border-border-subtle">
            {row.map((cell, c) =>
              c === 0 ? (
                <th
                  key={c}
                  scope="row"
                  className="py-2 pe-3 text-start font-medium text-foreground"
                >
                  {cell}
                </th>
              ) : (
                <td
                  key={c}
                  className={cn(
                    "py-2 pe-3 text-secondary",
                    c === row.length - 1 && "pe-0 text-end",
                  )}
                >
                  {cell}
                </td>
              ),
            )}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function PageView({
  page,
  labels,
  mark,
  tintBlockId,
  activeSelectionBlockId,
  inert,
  onAskSelection,
}: Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const [pending, setPending] = useState<PendingSelection | null>(null);

  const captureSelection = (clientX?: number) => {
    const root = rootRef.current;
    const sel = window.getSelection();
    if (!root || !sel || sel.isCollapsed || !sel.rangeCount) {
      setPending(null);
      return;
    }
    const text = sel.toString().trim();
    const anchor =
      sel.anchorNode instanceof Element
        ? sel.anchorNode
        : sel.anchorNode?.parentElement;
    const blockEl = anchor?.closest<HTMLElement>("[data-block-id]");
    if (!text || !blockEl || !root.contains(blockEl)) {
      setPending(null);
      return;
    }
    const block = page.blocks.find((b) => b.id === blockEl.dataset.blockId);
    if (!block) return;
    const rect = sel.getRangeAt(0).getBoundingClientRect();
    const rootRect = root.getBoundingClientRect();
    // Anchor the pill under the pointer (selection end), clamped inside
    // the page so it never covers the selected lines.
    const anchorX = (clientX ?? rect.right) - rootRect.left + root.scrollLeft;
    const center = Math.min(
      Math.max(anchorX, 80),
      Math.max(80, rootRect.width - 80),
    );
    setPending({
      blockId: block.id,
      label: blockLabel(block),
      text,
      top: rect.bottom - rootRect.top + root.scrollTop + 4,
      center,
    });
  };

  return (
    <div
      ref={rootRef}
      inert={inert || undefined}
      onMouseUp={(e) => captureSelection(e.clientX)}
      onKeyUp={(e) => {
        if (e.key === "Shift") captureSelection();
      }}
      className="relative min-w-0 flex-1 overflow-y-auto [&_*::selection]:bg-[color-mix(in_oklab,var(--accent)_24%,transparent)] [&_*::selection]:text-foreground"
    >
      <div className="mx-auto w-[min(608px,calc(100%-44px))] pt-8 pb-16">
        <header className="px-2">
          <h1 className="text-[20px] leading-[1.1] font-medium tracking-[-0.02em] text-foreground">
            {page.title}
          </h1>
          {page.meta ? (
            <p className={cn("mt-1.5 text-[12px] leading-[1.45]", MUTED)}>
              {page.meta}
            </p>
          ) : null}
        </header>
        <div className="mt-[18px]">
          {page.blocks.map((block, i) => (
            <div
              key={block.id}
              data-block-id={block.id}
              className={cn(
                "relative rounded-[10px] px-2 py-1 transition-colors duration-300",
                i > 0 && (block.kind === "heading" ? "mt-5" : "mt-1"),
                activeSelectionBlockId === block.id &&
                  "bg-[color-mix(in_oklab,var(--accent)_9%,transparent)]",
              )}
            >
              <BlockBody block={block} />
              {tintBlockId === block.id ? (
                <span
                  aria-hidden
                  className="pointer-events-none absolute inset-0 overflow-hidden rounded-[10px]"
                >
                  <motion.span
                    className="absolute inset-0 bg-[color-mix(in_oklab,var(--accent)_12%,transparent)]"
                    initial={{ opacity: reduced ? 0 : 1, x: reduced ? "0%" : "-100%" }}
                    animate={{ opacity: [1, 1, 0], x: reduced ? "0%" : "100%" }}
                    transition={pickTransition(reduced, {
                      duration: 0.9,
                      ease: motionTokens.ease.enter,
                    })}
                  />
                </span>
              ) : null}
            </div>
          ))}
        </div>
      </div>
      {pending ? (
        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => {
            onAskSelection(pending);
            setPending(null);
          }}
          style={{ top: pending.top, left: pending.center }}
          className="absolute z-10 flex h-8 -translate-x-1/2 items-center gap-2 rounded-full border border-border-subtle bg-surface px-3 text-[13px] font-medium whitespace-nowrap text-foreground shadow-raised outline-none focus-visible:ring-2 focus-visible:ring-focus"
        >
          <span className="flex size-3.5 items-center justify-center">
            {mark}
          </span>
          {labels.askAboutSelection}
        </button>
      ) : null}
    </div>
  );
}
