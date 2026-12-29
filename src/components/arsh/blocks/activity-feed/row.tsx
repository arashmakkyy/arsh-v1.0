import { AnimatePresence, motion } from "motion/react";
import { Avatar } from "./orb";
import { Detail } from "./detail";
import { motionTokens, pickTransition } from "./motion";
import type { Activity, ActivityFeedLabels } from "./types";
import { cn } from "./cn";

interface RowProps {
  item: Activity;
  labels: ActivityFeedLabels;
  expanded: boolean;
  /** Delay (s) before unread styling releases during the mark-all sweep. */
  sweepDelay: number | null;
  last: boolean;
  reduced: boolean;
  onToggle: (item: Activity) => void;
}

export function Row({ item, labels, expanded, sweepDelay, last, reduced, onToggle }: RowProps) {
  const unread = !!item.unread;
  const delay = sweepDelay !== null && !reduced ? `${sweepDelay}s` : undefined;
  const release = "transition-colors duration-300";
  const detailId = `activity-detail-${item.id}`;
  return (
    <li className="relative rounded-xl px-3 py-2.5 transition-colors hover:bg-surface-muted/70">
      {!last && <span aria-hidden="true" className="absolute start-[27px] top-[46px] bottom-[-8px] w-px bg-border-subtle" />}
      <div className="relative flex gap-3">
        <Avatar hue={item.hue} type={item.type} failed={item.detail?.kind === "deploy" && item.detail.failed} />
        <div className="min-w-0 flex-1">
          <button
            type="button"
            aria-expanded={item.detail ? expanded : undefined}
            aria-controls={item.detail ? detailId : undefined}
            onClick={() => onToggle(item)}
            className="block w-full rounded-lg text-start outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
          >
            <span className="flex items-start gap-3">
              <span dir="auto" className="min-w-0 flex-1 text-[13px] leading-[19px]">
                <strong className="font-medium text-foreground"><bdi dir="auto">{item.actor}</bdi></strong>{" "}
                <span className="text-secondary"><bdi dir="auto">{item.action}</bdi></span>{" "}
                <strong className="font-medium text-foreground"><bdi dir="auto">{item.target}</bdi></strong>
                {unread && <span className="sr-only">{labels.unreadSuffix}</span>}
              </span>
              <span
                style={{ transitionDelay: delay }}
                className={cn("shrink-0 pt-0.5 text-xs leading-[17px] tabular-nums", release, unread ? "font-medium text-[oklch(from_var(--accent)_max(l,min(l+0.08,0.63))_c_h)]" : "text-muted")}
              >
                <bdi dir="ltr">{item.time}</bdi>
              </span>
            </span>
            <span dir="auto" className="mt-px flex min-w-0 items-baseline gap-1.5 text-xs leading-[18px] text-muted">
              <span className="shrink-0"><bdi dir="auto">{item.project}</bdi></span>
              {item.preview && !expanded && (
                <span className="hidden min-w-0 items-baseline gap-1.5 @min-[560px]:flex">
                  <span aria-hidden="true">·</span>
                  <span className="truncate"><bdi dir="auto">{item.preview}</bdi></span>
                </span>
              )}
            </span>
          </button>
          <AnimatePresence initial={false}>
            {expanded && item.detail && (
              <motion.div
                id={detailId}
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={pickTransition(reduced, motionTokens.spring.smooth)}
                className="overflow-hidden"
              >
                <div className="pt-2.5 pb-1">
                  <Detail detail={item.detail} labels={labels} />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </li>
  );
}
