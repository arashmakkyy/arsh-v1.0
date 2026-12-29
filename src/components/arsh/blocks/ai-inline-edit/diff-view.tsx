import { Check, X } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "./cn";
import type { DiffToken, Hunk } from "./diff";
import type { AiInlineEditLabels } from "./types";

export function DiffView({
  before,
  after,
  tokens,
  hunks,
  decisions,
  labels,
  streaming,
  onDecide,
}: {
  before: string;
  after: string;
  tokens: DiffToken[];
  hunks: Hunk[];
  decisions: Map<number, "accepted" | "rejected">;
  labels: AiInlineEditLabels;
  streaming?: boolean;
  onDecide?: (hunk: Hunk, decision: "accepted" | "rejected") => void;
}) {
  const reduced = useReducedMotion();
  const owner = new Map<number, Hunk>();
  hunks.forEach((hunk) => {
    for (let i = hunk.from; i < hunk.to; i++) owner.set(i, hunk);
  });
  const renderToken = (token: DiffToken, index: number) => {
    const hunk = owner.get(index);
    const decision = hunk ? decisions.get(hunk.id) : undefined;
    if (token.kind === "del") {
      if (decision === "accepted") return null;
      return (
        <span
          key={index}
          className={cn(
            decision === "rejected"
              ? "text-foreground"
              : "text-secondary line-through decoration-[color-mix(in_oklab,var(--tone-rose)_78%,var(--tone-amber))] decoration-1",
          )}
        >
          {token.text}
        </span>
      );
    }
    if (token.kind === "ins") {
      if (decision === "rejected") return null;
      return (
        <motion.span
          key={index}
          initial={streaming && !reduced ? { opacity: 0, filter: "blur(3px)" } : false}
          animate={{ opacity: 1, filter: "blur(0px)" }}
          transition={{ duration: 0.35 }}
          className="rounded-[3px] bg-[color-mix(in_oklab,var(--tone-green)_20%,transparent)] px-px"
        >
          {token.text}
        </motion.span>
      );
    }
    return <span key={index}>{token.text}</span>;
  };
  const rendered: React.ReactNode[] = [];
  let index = 0;
  while (index < tokens.length) {
    const hunk = owner.get(index);
    if (!hunk || streaming || !onDecide) {
      rendered.push(renderToken(tokens[index]!, index));
      index++;
      continue;
    }
    const slice = tokens.slice(hunk.from, hunk.to);
    const decided = decisions.has(hunk.id);
    rendered.push(
      <span
        key={`hunk-${hunk.id}`}
        role="group"
        tabIndex={decided ? -1 : 0}
        aria-label={`Change "${hunk.removed}" ${labels.changeTo} "${hunk.inserted}". Enter accepts, Backspace rejects.`}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            event.preventDefault();
            onDecide(hunk, "accepted");
          } else if (event.key === "Backspace") {
            event.preventDefault();
            onDecide(hunk, "rejected");
          }
        }}
        className="group relative rounded-[4px] outline-none transition-colors hover:bg-[color-mix(in_oklab,var(--foreground)_6%,transparent)] focus-visible:bg-[color-mix(in_oklab,var(--foreground)_6%,transparent)] focus-visible:ring-2 focus-visible:ring-accent/50"
      >
        {!decided ? (
          <span className="absolute -top-[30px] start-0 z-10 hidden items-center gap-0.5 rounded-[9px] border border-border-subtle bg-surface p-0.5 shadow-[var(--shadow-raised)] group-hover:flex group-focus-within:flex">
            <button
              type="button"
              aria-label={labels.acceptChange}
              onClick={() => onDecide(hunk, "accepted")}
              className="inline-flex h-6 w-[26px] cursor-pointer items-center justify-center rounded-lg text-secondary outline-none transition hover:bg-surface-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-accent/50"
            >
              <Check size={14} aria-hidden />
            </button>
            <button
              type="button"
              aria-label={labels.rejectChange}
              onClick={() => onDecide(hunk, "rejected")}
              className="inline-flex h-6 w-[26px] cursor-pointer items-center justify-center rounded-lg text-secondary outline-none transition hover:bg-surface-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-accent/50"
            >
              <X size={14} aria-hidden />
            </button>
          </span>
        ) : null}
        {slice.map((token, offset) => renderToken(token, hunk.from + offset))}
      </span>,
    );
    index = hunk.to;
  }
  return (
    <>
      {before}
      {rendered}
      {after}
    </>
  );
}
