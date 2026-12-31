"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import type { MrrMovement } from "./data";
import { fmtAmount, type MrrUnit } from "./geometry";
import { motionTokens, pickTransition } from "./motion";
import { Counter, Swap } from "./parts";
import { cn } from "./cn";

export const KIND_VAR: Record<MrrMovement["kind"], string> = {
  start: "var(--mrr-accent)",
  end: "var(--mrr-accent)",
  gain: "var(--mrr-pos)",
  loss: "var(--mrr-neg)",
};

export function MrrPanel({
  movement,
  unit,
  start,
}: {
  movement: MrrMovement;
  unit: MrrUnit;
  start: number;
}) {
  const reduced = useReducedMotion();
  const signed = movement.kind === "gain" || movement.kind === "loss";
  const color = KIND_VAR[movement.kind];
  const headingId = `mrr-panel-${movement.id}`;

  return (
    <section aria-labelledby={headingId} className="border-t border-[color:var(--mrr-line)] pt-4">
      <div className="flex items-center justify-between gap-4">
        <h3 id={headingId} className="flex items-center gap-2">
          <motion.span
            aria-hidden="true"
            className="size-2 shrink-0 rounded-full"
            animate={{ backgroundColor: color }}
            transition={pickTransition(reduced, { duration: 0.25 })}
          />
          <span className="font-[family-name:var(--font-display)] text-[13px] leading-[14.3px] font-medium tracking-[-0.39px] text-foreground">
            <Swap text={movement.title} />
          </span>
        </h3>
        <Counter
          text={fmtAmount(movement.amount, unit, start, signed)}
          className="text-[13px] leading-[18.85px] font-medium text-foreground"
        />
      </div>
      <p className="mt-[2px] text-[12px] leading-[17.4px] text-[color:var(--mrr-muted)]">
        <Counter text={movement.accounts.toLocaleString("en-US")} />{" "}
        <Swap text={movement.meta} />
      </p>

      <ul className="mt-[8px] max-h-[280px] overflow-y-auto [scrollbar-width:thin]">
        <AnimatePresence mode="popLayout" initial={false}>
          {movement.rows.map((row) => {
            const share = Math.min(Math.abs(row.amount / movement.amount) * 100, 100);
            const other = row.name === "Other accounts";
            return (
              <motion.li
                key={`${row.name}-${row.detail}`}
                layout={!reduced}
                initial={reduced ? { opacity: 0 } : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduced ? { opacity: 0 } : { opacity: 0, y: -6 }}
                transition={pickTransition(reduced, { duration: 0.3, ease: motionTokens.ease.standard })}
                className="pt-[6px] pb-[5px]"
              >
                <div className="flex items-baseline justify-between gap-4">
                  <span
                    className={cn(
                      "min-w-0 truncate text-[13px] leading-[18.85px]",
                      other ? "text-secondary" : "text-foreground",
                    )}
                  >
                    <bdi dir="auto">{row.name}</bdi>
                  </span>
                  <Counter
                    text={fmtAmount(row.amount, unit, start, signed)}
                    className="shrink-0 text-[13px] leading-[18.85px] text-foreground"
                  />
                </div>
                <p className="truncate text-[12px] leading-[17.4px] text-[color:var(--mrr-muted)]">
                  <bdi dir="auto">{row.detail}</bdi>
                </p>
                <div
                  aria-hidden="true"
                  className="mt-[6px] h-[2px] overflow-hidden rounded-[1px] bg-[color:var(--mrr-share)]"
                >
                  <motion.div
                    className="h-full rounded-[1px]"
                    initial={false}
                    animate={{ width: `${share}%`, backgroundColor: color }}
                    transition={pickTransition(reduced, { duration: 0.45, ease: motionTokens.ease.standard })}
                  />
                </div>
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ul>
      <p className="mt-2 text-[12px] leading-[17.4px] text-[color:var(--mrr-muted)]">
        Select a bar to see accounts
      </p>
    </section>
  );
}
