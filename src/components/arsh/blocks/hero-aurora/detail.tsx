import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check } from "lucide-react";
import { motionTokens, pickTransition } from "./motion";
import { AvatarOrb, Latin, Shimmer, TeamIcon } from "./parts";
import type { HeroAuroraTeam } from "./types";
import type { RowIssue } from "./use-hero-aurora";

/** Selected-issue detail pane; swaps to a reading skeleton while routing. */
export function DetailPane({
  row,
  team,
}: {
  row: RowIssue | null;
  team: HeroAuroraTeam | undefined;
}) {
  const reduced = useReducedMotion();
  if (!row) return null;
  return (
    <section
      aria-label="Selected issue"
      style={{ textAlign: "left" }}
      className="relative hidden border-s border-[oklch(0.93_0.008_290)] p-5 text-xs @min-[860px]:block dark:border-[oklch(1_0_0/0.07)]"
    >
      <AnimatePresence initial={false} mode="wait">
        <motion.div
          key={row.rowKey + (row.routing ? "-routing" : "-routed")}
          initial={reduced ? { opacity: 0 } : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduced ? { opacity: 0 } : { opacity: 0, y: -6 }}
          transition={pickTransition(reduced, {
            duration: motionTokens.duration.considered,
            ease: motionTokens.ease.enter,
          })}
          className="grid"
        >
          <p className="flex items-center gap-2 text-muted">
            {row.routing ? null : <TeamIcon teamId={row.team} />}
            <Latin>{row.routing ? "New report" : row.id}</Latin>
          </p>
          <h2 className="mt-2.5 text-[15px] leading-[21px] font-medium text-foreground">
            <Latin>{row.title}</Latin>
          </h2>
          {row.routing ? (
            <div className="mt-[18px] grid gap-2.5" aria-hidden>
              <Shimmer>Reading the report and stack trace</Shimmer>
              <span className="block h-2.5 rounded-[5px] bg-[oklch(0.965_0.008_290)] shadow-[inset_0_0_0_1px_oklch(0.93_0.008_290)] dark:bg-[oklch(1_0_0/0.06)] dark:shadow-[inset_0_0_0_1px_oklch(1_0_0/0.07)]" />
              <span className="block h-2.5 w-[62%] rounded-[5px] bg-[oklch(0.965_0.008_290)] shadow-[inset_0_0_0_1px_oklch(0.93_0.008_290)] dark:bg-[oklch(1_0_0/0.06)] dark:shadow-[inset_0_0_0_1px_oklch(1_0_0/0.07)]" />
            </div>
          ) : (
            <>
              <div className="mt-4 flex items-center gap-2.5 border-t border-[oklch(0.93_0.008_290)] pt-[17px] dark:border-[oklch(1_0_0/0.07)]">
                <AvatarOrb name={row.assignee} size={28} />
                <span className="grid leading-[15.6px]">
                  <span className="font-medium text-foreground">
                    <Latin>{row.assignee}</Latin>
                  </span>
                  <span className="text-muted">
                    <Latin>{`${team?.name ?? row.team} team`}</Latin>
                  </span>
                </span>
              </div>
              <p className="mt-[18px] text-secondary">
                <Latin>{`Why it went to ${team?.name ?? row.team}`}</Latin>
              </p>
              <ul className="mt-2.5 grid gap-2.5">
                {row.reasons.map((reason, i) => (
                  <motion.li
                    key={reason}
                    className="grid grid-cols-[14px_minmax(0,1fr)] gap-[9px] leading-[17.4px] text-foreground"
                    initial={reduced ? { opacity: 0 } : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={pickTransition(reduced, {
                      duration: motionTokens.duration.considered,
                      ease: motionTokens.ease.enter,
                      delay: reduced ? 0 : 0.08 + i * 0.09,
                    })}
                  >
                    <Check
                      aria-hidden
                      strokeWidth={1.5}
                      className="mt-[1.7px] size-3.5 text-[color:var(--tone-green)]"
                    />
                    <span>
                      <bdi dir="ltr" className="inline-block max-w-full align-bottom text-pretty">
                        {reason}
                      </bdi>
                    </span>
                  </motion.li>
                ))}
              </ul>
            </>
          )}
        </motion.div>
      </AnimatePresence>
    </section>
  );
}
