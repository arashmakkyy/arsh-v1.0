import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowRight, CircleAlert, CircleHelp, Pause, Play, RotateCw } from "lucide-react";
import { ClaudeLogo } from "../../lib/brand-icons";
import { pickTransition } from "../../lib/motion-tokens";
import { Connector } from "./connector";
import { Lane } from "./lanes";
import { ChannelMark, Orb, intentIcon, sentimentIcon, sentimentTone } from "./parts";
import { peekAssignee } from "./peek";
import { useTicketRouter } from "./use-ticket-router";
import type { TicketRouterProps } from "./types";

export function TicketRouter(props: TicketRouterProps) {
  const {
    maxVisible = 3, title = "Ticket routing", model = "Claude Haiku 5.5", modelMark, className,
  } = props;
  const reduced = useReducedMotion();
  const {
    labels, lanes, paused, phase, result, errorText, routed, counts, routedToday,
    announcement, rootRef, current, reviewLane, laneLabel, togglePause, confirmReview,
    sendToReview, setPhase, targetLaneId, low, pass, rr,
  } = useTicketRouter(props);
  const simulated = !props.classify;
  const IntentIcon = result ? intentIcon(result.intent) : null;
  const SentimentIcon = result ? sentimentIcon(result.sentiment) : null;
  const received = current ? (pass > 0 && simulated ? "now" : current.receivedAt) : undefined;

  return (
    <div className="@container w-full">
    <section
      ref={rootRef}
      aria-label={title}
      className={`w-full max-w-[840px] rounded-[24px] border border-border bg-surface p-2 pt-[17px] @max-[600px]:border-0 @max-[600px]:bg-transparent @max-[600px]:p-0 ${className ?? ""}`}
    >
      <div className="flex h-8 items-center gap-2 px-[13px] @max-[600px]:px-0">
        <span className="inline-flex shrink-0" aria-hidden="true">{modelMark ?? <ClaudeLogo size={16} />}</span>
        <h2 className="truncate text-[13px] leading-5 font-medium text-foreground">
          <bdi dir="ltr">{title}</bdi>
        </h2>
        <span className="truncate text-xs leading-5 text-muted @max-[600px]:hidden">
          <bdi dir="ltr">{model}</bdi>
        </span>
        <span className="ms-auto flex items-center gap-3">
          <span className="text-xs leading-5 text-muted @max-[600px]:hidden">
            <span className="tabular-nums">{routedToday}</span> {labels.routedToday}
          </span>
          <button
            type="button"
            onClick={togglePause}
            className="flex h-8 cursor-pointer items-center gap-2 rounded-[13px] border border-border bg-surface px-3 text-[13px] font-medium text-foreground transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-[var(--focus-outline)]"
          >
            {paused ? <Play size={14} /> : <Pause size={14} />}
            {paused ? labels.resume : labels.pause}
          </button>
        </span>
      </div>

      <div className="mt-2 rounded-[15px] border border-border bg-surface px-3 py-3 @max-[600px]:border-0 @max-[600px]:px-0">
        <AnimatePresence mode="wait" initial={false}>
          {current && phase !== "caught-up" ? (
            <motion.div
              key={`${current.id}-${pass}`}
              initial={reduced ? { opacity: 0 } : { opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, transition: { duration: 0.1 } }}
              transition={pickTransition(reduced, { duration: 0.16, ease: [0.22, 1, 0.36, 1] })}
            >
              <div className="flex h-[18px] items-center gap-2">
                <ChannelMark channel={current.channel} size={16} />
                <span className="truncate text-xs leading-[18px] font-medium text-foreground">
                  <bdi dir="ltr">{current.customer}</bdi>
                </span>
                <span className="truncate text-xs leading-[18px] text-muted">
                  <bdi dir="ltr">{current.company}</bdi>
                </span>
                {received ? (
                  <span className="ms-auto shrink-0 text-xs leading-[18px] text-muted tabular-nums">
                    <bdi dir="ltr">{received}</bdi>
                  </span>
                ) : null}
              </div>
              <p className="mt-2 truncate text-[13px] leading-5 font-medium text-foreground">
                <bdi dir="ltr">{current.subject}</bdi>
              </p>
              <p className="truncate text-[13px] leading-5 text-secondary @max-[600px]:whitespace-normal">
                <bdi dir="ltr">{current.preview}</bdi>
              </p>
            </motion.div>
          ) : (
            <motion.p
              key="caught-up"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex h-[66px] items-center text-[13px] leading-5 text-secondary"
            >
              {labels.allCaughtUp}
            </motion.p>
          )}
        </AnimatePresence>

        <div className="mt-[32px] border-t border-border-subtle pt-3">
          <div className="flex min-h-8 flex-wrap items-center gap-2 @max-[600px]:flex-col @max-[600px]:items-start">
            {phase === "classifying" || phase === "caught-up" ? (
              <span className="animate-pulse text-xs leading-5 text-secondary">
                {phase === "caught-up" ? labels.allCaughtUp : labels.classifying}
              </span>
            ) : phase === "error" ? (
              <>
                <span className="flex items-center gap-2 text-[13px] leading-5 text-[oklch(from_var(--danger)_min(l,0.55)_c_h)]">
                  <CircleAlert size={16} className="shrink-0" />
                  <bdi dir="ltr">{errorText}</bdi>
                </span>
                <span className="ms-auto flex items-center gap-2">
                  <button
                    type="button" onClick={sendToReview}
                    className="h-8 cursor-pointer rounded-[13px] px-3 text-[13px] font-medium text-foreground transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-[var(--focus-outline)]"
                  >
                    {labels.sendToReview}
                  </button>
                  <button
                    type="button" onClick={() => setPhase("classifying")}
                    className="flex h-8 cursor-pointer items-center gap-2 rounded-[13px] border border-border bg-surface px-3 text-[13px] font-medium text-foreground transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-[var(--focus-outline)]"
                  >
                    <RotateCw size={14} />
                    {labels.retry}
                  </button>
                </span>
              </>
            ) : result ? (
              <>
                {[0, 1, 2].map((i) => (
                  <motion.span
                    key={i}
                    initial={reduced ? { opacity: 0 } : { opacity: 0, y: 3 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: reduced ? 0 : i * 0.05, duration: 0.18 }}
                    className={`flex h-7 items-center gap-1.5 rounded-full border px-2.5 text-xs font-medium ${
                      i === 0
                        ? "border-border bg-surface-muted text-secondary"
                        : i === 1
                          ? sentimentTone(result.sentiment)
                          : low
                            ? "border-[color-mix(in_oklab,var(--tone-amber)_38%,var(--surface))] bg-[color-mix(in_oklab,var(--tone-amber)_13%,var(--surface))] text-[oklch(from_var(--tone-amber)_min(l,0.52)_c_h)]"
                            : "border-[color-mix(in_oklab,var(--accent)_32%,var(--surface))] bg-[color-mix(in_oklab,var(--accent)_9%,var(--surface))] text-[oklch(from_var(--accent)_min(l,0.55)_c_h)]"
                    }`}
                  >
                    {i === 0 && IntentIcon ? <IntentIcon size={14} /> : null}
                    {i === 1 && SentimentIcon ? <SentimentIcon size={14} /> : null}
                    {i === 2 ? (
                      <>
                        <span className="h-1 w-[18px] overflow-hidden rounded-full bg-current/25 @max-[400px]:hidden" aria-hidden="true">
                          <span
                            className="block h-full rounded-full bg-current"
                            style={{ width: `${Math.round(result.confidence * 100)}%` }}
                          />
                        </span>
                        <span className="tabular-nums">{Math.round(result.confidence * 100)}%</span>
                        <span className="sr-only">{low ? labels.confidenceLow : labels.confidence}</span>
                      </>
                    ) : (
                      <bdi dir="ltr">{i === 0 ? result.intent : result.sentiment}</bdi>
                    )}
                  </motion.span>
                ))}
                <motion.span
                  initial={reduced ? { opacity: 0 } : { opacity: 0, y: 3 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: reduced ? 0 : 0.15, duration: 0.18 }}
                  className="ms-auto flex items-center gap-2 text-[13px] leading-5 @max-[600px]:ms-0"
                >
                  <ArrowRight size={14} className="text-muted rtl:-scale-x-100" />
                  {low ? (
                    <>
                      <CircleHelp size={14} className="text-[oklch(from_var(--tone-amber)_min(l,0.58)_c_h)]" />
                      <span className="font-medium text-foreground">
                        <bdi dir="ltr">{reviewLane.label}</bdi>
                      </span>
                    </>
                  ) : (
                    <>
                      <span className="font-medium text-foreground">
                        <bdi dir="ltr">{laneLabel(targetLaneId ?? "")}</bdi>
                      </span>
                      <Orb name={peekAssignee(lanes, rr.current, targetLaneId ?? "")} size={18} />
                      <span className="text-secondary">
                        <bdi dir="ltr">{peekAssignee(lanes, rr.current, targetLaneId ?? "")}</bdi>
                      </span>
                    </>
                  )}
                </motion.span>
              </>
            ) : null}
          </div>
        </div>
      </div>

      <Connector lanes={lanes.length} target={targetLaneId ? lanes.findIndex((l) => l.id === targetLaneId) : -1} review={low} />
      <div className="grid grid-cols-4 gap-2 @max-[600px]:grid-cols-2">
        {lanes.map((lane) => (
          <Lane
            key={lane.id}
            lane={lane}
            rows={routed.filter((r) => r.lane === lane.id)}
            count={counts[lane.id] ?? 0}
            maxVisible={maxVisible}
            highlight={targetLaneId === lane.id}
            labels={labels}
            laneLabel={laneLabel}
            onReview={confirmReview}
          />
        ))}
      </div>
      <p aria-live="polite" className="sr-only">{announcement}</p>
    </section>
    </div>
  );
}

