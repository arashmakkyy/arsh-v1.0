import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowRight, CircleHelp } from "lucide-react";
import { pickTransition } from "../../lib/motion-tokens";
import { ChannelMark, Orb } from "./parts";
import type { RoutedTicket, TicketLane, TicketRouterLabels } from "./types";

function fill(template: string, values: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (_, k: string) => values[k] ?? "");
}

interface LaneProps {
  lane: TicketLane;
  rows: RoutedTicket[];
  count: number;
  maxVisible: number;
  highlight: boolean;
  labels: TicketRouterLabels;
  laneLabel: (id: string) => string;
  onReview: (row: RoutedTicket) => void;
}

export function Lane({ lane, rows, count, maxVisible, highlight, labels, laneLabel, onReview }: LaneProps) {
  const reduced = useReducedMotion();
  const visible = rows.slice(0, maxVisible);
  return (
    <div
      className={`rounded-[15px] border p-[3px] transition-colors duration-300 ${
        highlight
          ? lane.review
            ? "border-[color-mix(in_oklab,var(--tone-amber)_55%,var(--surface))] bg-[color-mix(in_oklab,var(--tone-amber)_8%,var(--surface))]"
            : "border-[color-mix(in_oklab,var(--accent)_45%,var(--surface))] bg-[color-mix(in_oklab,var(--accent)_6%,var(--surface))]"
          : "border-transparent bg-surface-muted"
      }`}
    >
      <div className="flex items-baseline justify-between px-3 pt-[7px]">
        <h3 className="truncate text-[13px] leading-5 font-medium text-foreground">
          <bdi dir="ltr">{lane.label}</bdi>
        </h3>
        <span className="text-xs leading-5 text-secondary tabular-nums">{count}</span>
      </div>
      <ul aria-label={`${lane.label}, ${count}`} className="mt-1.5 @min-[601px]:min-h-[165px] @max-[600px]:min-h-[112px] @max-[600px]:[&>li:nth-child(3)]:hidden">
        <AnimatePresence initial={false}>
          {visible.map((row) => {
            const pct = Math.round(row.classification.confidence * 100);
            const inner = (
              <>
                <span className="flex items-center">
                  <ChannelMark channel={row.ticket.channel} />
                </span>
                <span className="truncate text-[13px] leading-5 text-foreground">
                  <bdi dir="ltr">{row.ticket.subject}</bdi>
                </span>
                <span aria-hidden="true" />
                <span className="flex items-center">
                  {lane.review ? (
                    <CircleHelp size={14} className="text-[oklch(from_var(--tone-amber)_min(l,0.58)_c_h)]" />
                  ) : (
                    <Orb name={row.assignee ?? ""} />
                  )}
                </span>
                <span className="truncate text-xs leading-[18px] text-secondary">
                  <bdi dir="ltr">
                    {lane.review
                      ? `${laneLabel(row.suggestedLane ?? "")}?`
                      : (row.assignee ?? "").split(" ")[0]}
                  </bdi>
                  {lane.review ? <span className="sr-only"> {labels.suggested}</span> : null}
                </span>
                <span className="flex items-center gap-1 text-xs leading-[18px] text-muted tabular-nums">
                  {pct}%
                  {lane.review ? (
                    <ArrowRight
                      size={14}
                      className="text-accent opacity-0 transition-opacity group-hover:opacity-100 rtl:-scale-x-100"
                    />
                  ) : null}
                </span>
              </>
            );
            const grid =
              "grid h-14 w-full grid-cols-[14px_minmax(0,1fr)_auto] grid-rows-[20px_18px] items-center gap-x-2 gap-y-0.5 rounded-[11px] px-2 text-start";
            return (
              <motion.li
                key={`${row.ticket.id}-${row.lane}`}
                layout={!reduced}
                initial={reduced ? { opacity: 0 } : { opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 56 }}
                exit={reduced ? { opacity: 0 } : { opacity: 0, height: 0 }}
                transition={pickTransition(reduced, { type: "spring", visualDuration: 0.24, bounce: 0 })}
                className="overflow-hidden"
              >
                {lane.review ? (
                  <button
                    type="button"
                    onClick={() => onReview(row)}
                    aria-label={fill(labels.reviewButtonLabel, {
                      subject: row.ticket.subject,
                      customer: row.ticket.customer,
                      confidence: String(pct),
                      lane: laneLabel(row.suggestedLane ?? ""),
                    })}
                    className={`${grid} group cursor-pointer transition-colors hover:bg-surface focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--focus-outline)]`}
                  >
                    {inner}
                  </button>
                ) : (
                  <div className={grid}>{inner}</div>
                )}
              </motion.li>
            );
          })}
        </AnimatePresence>
        {visible.length === 0 ? (
          <li className="px-2 pt-2 text-xs leading-[18px] text-muted">{labels.noTickets}</li>
        ) : null}
      </ul>
    </div>
  );
}

