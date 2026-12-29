import { CircleAlert, PencilLine, RotateCcw, Undo2, X } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import type { Ref, RefObject } from "react";
import { cn } from "./cn";
import { addedColumns, blockLabel, wordCount, wordDiff } from "./diff";
import type { SidePanelLabels } from "./labels";
import { MUTED } from "./page-view";
import type { PageBlock, Turn } from "./types";

export function SmallButton({
  variant = "secondary",
  className,
  ref,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "secondary" | "primary" | "ghost";
  ref?: Ref<HTMLButtonElement>;
}) {
  return (
    <button
      type="button"
      ref={ref}
      {...props}
      className={cn(
        "inline-flex h-8 shrink-0 items-center justify-center gap-2 rounded-[13px] px-3 text-[13px] font-medium whitespace-nowrap outline-none transition-colors focus-visible:ring-2 focus-visible:ring-focus disabled:opacity-50",
        variant === "secondary" &&
          "border border-border-subtle bg-surface text-foreground hover:bg-surface-muted",
        variant === "primary" &&
          "border border-accent bg-accent text-accent-foreground hover:bg-accent-strong",
        variant === "ghost" && "text-secondary hover:bg-surface-muted",
        className,
      )}
    />
  );
}

function DiffBody({ before, after }: { before: PageBlock; after: PageBlock }) {
  if (before.kind === "table" && after.kind === "table") {
    const added = new Set(addedColumns(before, after));
    const cell = (value: string, isAdded: boolean, head: boolean) => (
      <td
        key={value + (head ? "-h" : "")}
        className={cn(
          "py-1 pe-3",
          head && "pb-1.5 text-[12px]",
          !head && "text-secondary",
        )}
      >
        {isAdded ? (
          <ins className="rounded bg-success/15 px-0.5 text-foreground no-underline">
            {value}
          </ins>
        ) : (
          value
        )}
      </td>
    );
    return (
      <table className="w-full border-collapse text-[12px] leading-[1.45]">
        <thead>
          <tr className={MUTED}>
            {after.columns.map((c) => cell(c, added.has(c), true))}
          </tr>
        </thead>
        <tbody>
          {after.rows.map((row, r) => (
            <tr key={r} className="border-t border-border-subtle">
              {row.map((value, c) =>
                c === 0 ? (
                  <th
                    key={c}
                    scope="row"
                    className="py-1 pe-3 text-start font-medium text-foreground"
                  >
                    {value}
                  </th>
                ) : (
                  cell(value, added.has(after.columns[c] ?? ""), false)
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    );
  }
  const beforeText = before.kind === "table" ? "" : before.text;
  const afterText = after.kind === "table" ? "" : after.text;
  return (
    <p className="text-[13px] leading-[1.6] tracking-normal text-foreground">
      {wordDiff(beforeText, afterText).map((token, i) => (
        <span key={i}>
          {i > 0 ? " " : null}
          {token.kind === "same" ? (
            <span>{token.text.trim()}</span>
          ) : token.kind === "ins" ? (
            <ins className="rounded bg-success/15 px-0.5 no-underline">
              {token.text.trim()}
            </ins>
          ) : (
            <del className={cn("line-through", MUTED)}>{token.text.trim()}</del>
          )}
        </span>
      ))}
    </p>
  );
}

/** Dotted sparkle status glyph (applied / reading states). */
export function DottedSparkle({ className }: { className?: string }) {
  const dots: Array<[number, number, number, number]> = [
    [7, 7, 1.35, 1], [7, 2.6, 1.05, 0.85], [7, 11.4, 1.05, 0.85],
    [2.6, 7, 1.05, 0.85], [11.4, 7, 1.05, 0.85], [3.9, 3.9, 0.8, 0.4],
    [10.1, 3.9, 0.8, 0.4], [3.9, 10.1, 0.8, 0.4], [10.1, 10.1, 0.8, 0.4],
  ];
  return (
    <svg aria-hidden viewBox="0 0 14 14" fill="currentColor"
      className={cn("size-3.5 shrink-0", className)}>
      {dots.map(([cx, cy, r, opacity], i) => (
        <circle key={i} cx={cx} cy={cy} r={r} opacity={opacity} />
      ))}
    </svg>
  );
}

interface Props {
  turn: Turn;
  before: PageBlock | undefined;
  labels: SidePanelLabels;
  applyRef?: RefObject<HTMLButtonElement | null>;
  onApply: () => void;
  onDiscard: () => void;
}

export function ChangeCard({
  turn,
  before,
  labels,
  applyRef,
  onApply,
  onDiscard,
}: Props) {
  const reduced = useReducedMotion();
  if (!turn.change || !before) return null;
  const after = turn.change.after;
  const added = addedColumns(before, after);
  const meta = added.length
    ? labels.addsColumn(added[0]!)
    : labels.wordsMeta(
        wordCount(after.kind === "table" ? "" : after.text),
        wordCount(before.kind === "table" ? "" : before.text),
      );
  const state = turn.changeState ?? "pending";
  return (
    <div className="overflow-hidden rounded-lg border border-border bg-surface">
      <div className="flex items-center gap-[7px] px-3 pt-2.5">
        <PencilLine aria-hidden className={cn("size-3.5 shrink-0", MUTED)} />
        <span className="text-[12px] leading-[1.45] font-medium text-foreground">
          {blockLabel(before)}
        </span>
        <span className={cn("ms-auto text-[12px] leading-[1.45]", MUTED)}>
          {meta}
        </span>
      </div>
      <div className="px-3 pt-2 pb-3">
        <DiffBody before={before} after={after} />
      </div>
      <div className="border-t border-border-subtle">
        <motion.div
          key={state}
          initial={{ opacity: reduced ? 1 : 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: reduced ? 0 : 0.18 }}
          className="flex h-[43px] items-center gap-2 ps-3 pe-[7px]"
        >
          {state === "pending" ? (
            <>
              <span className="flex-1" />
              <SmallButton variant="ghost" onClick={onDiscard}>
                {labels.discard}
              </SmallButton>
              <SmallButton
                variant="primary"
                ref={applyRef}
                onClick={onApply}
                className="rounded-[10px]"
              >
                {labels.apply}
              </SmallButton>
            </>
          ) : (
            <span
              className={cn(
                "flex items-center gap-1.5 text-[12px] leading-[1.45]",
                state === "applied" ? "text-success" : MUTED,
              )}
            >
              {state === "applied" ? (
                <DottedSparkle />
              ) : state === "undone" ? (
                <Undo2 aria-hidden className="size-3.5" />
              ) : (
                <X aria-hidden className="size-3.5" />
              )}
              {state === "applied"
                ? labels.appliedToPage
                : state === "undone"
                  ? labels.undone
                  : labels.discarded}
            </span>
          )}
        </motion.div>
      </div>
    </div>
  );
}

export function ErrorCard({
  detail,
  model,
  labels,
  onRetry,
}: {
  detail: string;
  model: string;
  labels: SidePanelLabels;
  onRetry: () => void;
}) {
  return (
    <div className="flex items-center gap-2.5 rounded-lg border border-border bg-surface py-2.5 ps-3 pe-2.5">
      <CircleAlert aria-hidden className="size-4 shrink-0 text-danger" />
      <span className="min-w-0 flex-1 text-[12px] leading-[1.45] text-foreground">
        {labels.didNotRespond(model)}
        <span className={cn("block", MUTED)}>{detail}</span>
      </span>
      <SmallButton onClick={onRetry}>
        <RotateCcw aria-hidden className="size-3.5" />
        {labels.retry}
      </SmallButton>
    </div>
  );
}
