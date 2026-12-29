import { useEffect, useRef, useState } from "react";
import * as Tooltip from "@radix-ui/react-tooltip";
import { AnimatePresence, motion } from "motion/react";
import {
  AlertCircle,
  Check,
  Copy,
  FileText,
  LoaderCircle,
  RotateCcw,
} from "lucide-react";
import { motionTokens } from "../../lib/motion-tokens";
import { MeetingNotes } from "./notes";
import { FOCUS_RING, GHOST_BTN, ModelMark, Orb, PlatformMark, Tip } from "./orb";
import { useMeetingSummary } from "./use-meeting-summary";
import { formatDay, formatRange, type MeetingSummaryProps } from "./types";

/**
 * AI notes for one call: a meeting header, then Summary, Decisions and
 * Action items that stream in after a short summarizing pass. Each point
 * links to its transcript quote, and each action item can be checked off
 * or sent to Linear or Notion. With no props it plays a sample and
 * simulates every send.
 */
export function MeetingSummary(props: MeetingSummaryProps) {
  const state = useMeetingSummary(props);
  const {
    meeting, labels, reduced, rootRef, status, error, model, announce,
    copied, touched, empty, regenerate, copyNotes,
  } = state;
  const bodyRef = useRef<HTMLDivElement>(null);
  const [bodyHeight, setBodyHeight] = useState<number | undefined>(undefined);

  useEffect(() => {
    const el = bodyRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setBodyHeight(el.offsetHeight));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const fade = {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
    transition: { duration: 0.16 },
  };

  return (
    <Tooltip.Provider delayDuration={350}>
      <article
        ref={rootRef}
        aria-label={meeting.title}
        onPointerDown={() => (touched.current = true)}
        onKeyDown={() => (touched.current = true)}
        className={`@container w-full max-w-[640px] rounded-[20px] border border-border bg-surface text-[13px] leading-[22px] text-foreground [--ms-accent:var(--accent)] dark:[--ms-accent:oklch(from_var(--accent)_calc(max(l,min(l+0.08,0.63)))_c_h)] ${props.className ?? ""}`}
      >
        <header className="flex flex-wrap items-start gap-x-3 gap-y-2 border-b border-border-subtle px-5 pb-4 pt-[18px]">
          <PlatformMark platform={meeting.platform} />
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <h2 className="truncate text-[13px] font-medium leading-[14.3px]">
              <bdi>{meeting.title}</bdi>
            </h2>
            <p className="flex flex-wrap items-center gap-x-2 text-xs leading-5 text-secondary">
              <span className="sr-only">{labels.platformNames[meeting.platform]},</span>
              <bdi dir="ltr">{formatDay(meeting.startsAt)}</bdi>
              <span aria-hidden="true" className="size-[3px] rounded-full bg-current" />
              <bdi dir="ltr">{formatRange(meeting.startsAt, meeting.durationMinutes)}</bdi>
              <span aria-hidden="true" className="size-[3px] rounded-full bg-current" />
              <bdi dir="ltr">{labels.minutes(meeting.durationMinutes)}</bdi>
            </p>
          </div>
          <Tip label={meeting.attendees.map((a) => a.name).join(", ")}>
            <span
              tabIndex={0}
              aria-label={meeting.attendees.map((a) => a.name).join(", ")}
              className={`ms-auto flex items-center rounded-full p-[2px] @max-[460px]:order-3 @max-[460px]:ms-8 @max-[460px]:w-[calc(100%-2rem)] ${FOCUS_RING}`}
            >
              <span className="flex">
                {meeting.attendees.slice(0, 4).map((a, i) => (
                  <span key={a.id} className={i > 0 ? "-ms-1" : ""}>
                    <Orb attendee={a} index={i} size={22} ring />
                  </span>
                ))}
              </span>
              {meeting.attendees.length > 4 && (
                <bdi dir="ltr" className="ms-2 text-xs text-muted">
                  +{meeting.attendees.length - 4}
                </bdi>
              )}
            </span>
          </Tip>
        </header>

        <motion.div
          animate={{ height: bodyHeight }}
          transition={
            reduced ? { duration: 0 } : { duration: 0.24, ease: motionTokens.ease.standard }
          }
          className="overflow-hidden"
        >
          <div ref={bodyRef}>
            <AnimatePresence mode="wait" initial={false}>
              {status === "summarizing" ? (
                <motion.div
                  key="summarizing"
                  {...fade}
                  className="flex items-center gap-2.5 px-5 py-4 text-secondary"
                >
                  <LoaderCircle
                    size={14}
                    strokeWidth={1.5}
                    className={reduced ? "" : "animate-spin"}
                    aria-hidden="true"
                  />
                  <span className={reduced ? "" : "animate-pulse"}>
                    {labels.summarizing}
                  </span>
                </motion.div>
              ) : status === "error" ? (
                <motion.div key="error" {...fade} className="px-5 py-4">
                  <p className="flex items-center gap-2 font-medium">
                    <AlertCircle
                      size={15}
                      strokeWidth={1.5}
                      className="text-[var(--tone-rose)]"
                      aria-hidden="true"
                    />
                    {labels.errorTitle}
                  </p>
                  {error && (
                    <p className="ms-[23px] mt-0.5 text-secondary">
                      <bdi>{error}</bdi>
                    </p>
                  )}
                  <button
                    type="button"
                    onClick={regenerate}
                    className={`ms-[23px] mt-3 flex h-8 cursor-pointer items-center gap-2 rounded-[13px] border border-border px-3 font-medium transition-colors hover:bg-surface-muted ${FOCUS_RING}`}
                  >
                    <RotateCcw size={14} strokeWidth={1.5} aria-hidden="true" />
                    {labels.tryAgain}
                  </button>
                </motion.div>
              ) : empty ? (
                <motion.div key="empty" {...fade} className="px-5 py-4">
                  <p className="flex items-center gap-2 font-medium">
                    <FileText
                      size={15}
                      strokeWidth={1.5}
                      className="text-muted"
                      aria-hidden="true"
                    />
                    {labels.emptyTitle}
                  </p>
                  <p className="ms-[23px] mt-0.5 text-secondary">
                    {labels.emptyBody(labels.platformNames[meeting.platform])}
                  </p>
                </motion.div>
              ) : (
                <motion.div key="notes" {...fade}>
                  <MeetingNotes state={state} />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>

        <footer className="flex items-center gap-3 border-t border-border-subtle py-2 pe-3 ps-5">
          {model && (
            <p className="flex min-w-0 items-center gap-2 text-xs leading-[18px] text-muted">
              <span className="flex shrink-0 items-center" aria-hidden="true">
                {model.icon ?? <ModelMark />}
              </span>
              <bdi className="truncate text-secondary">{model.name}</bdi>
              {status === "error" && meeting.transcriptWords != null && (
                <>
                  <span
                    aria-hidden="true"
                    className="size-[3px] shrink-0 rounded-full bg-current"
                  />
                  <bdi dir="ltr" className="shrink-0">
                    {labels.words(meeting.transcriptWords.toLocaleString("en-US"))}
                  </bdi>
                </>
              )}
            </p>
          )}
          <div className="ms-auto flex items-center gap-0.5">
            <Tip label={labels.copyNotes}>
              <button
                type="button"
                aria-label={labels.copyNotes}
                onClick={() => void copyNotes()}
                className={`${GHOST_BTN} size-8`}
              >
                {copied ? (
                  <Check size={16} strokeWidth={1.5} className="text-[var(--tone-green)]" />
                ) : (
                  <Copy size={16} strokeWidth={1.5} />
                )}
              </button>
            </Tip>
            <Tip label={labels.regenerate}>
              <button
                type="button"
                aria-label={labels.regenerate}
                onClick={regenerate}
                className={`${GHOST_BTN} size-7`}
              >
                <RotateCcw size={16} strokeWidth={1.5} />
              </button>
            </Tip>
          </div>
        </footer>
        <p aria-live="polite" className="sr-only">
          {announce}
        </p>
      </article>
    </Tooltip.Provider>
  );
}
