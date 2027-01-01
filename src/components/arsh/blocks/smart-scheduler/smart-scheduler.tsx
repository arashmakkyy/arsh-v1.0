import { AnimatePresence, motion } from "motion/react";
import { ArrowUp, Sparkles } from "lucide-react";
import { cn } from "./cn";
import { formatTime } from "./data";
import { motionTokens, pickTransition } from "./motion";
import { Availability, Chips } from "./parts";
import type { SmartSchedulerProps } from "./types";
import { useSmartScheduler } from "./use-scheduler";
import { IdleBody, Invite, ReadingHint, SkeletonBody, SlotList } from "./views";

export function SmartScheduler(props: SmartSchedulerProps) {
  const s = useSmartScheduler(props);
  const { labels, organizer, directory, timeZone, meetLink, simulated, reduced } = s;
  const { query, setQuery, phase, setPhase, request, slots, active, setActive } = s;
  const { picked, title, setTitle, sendState, error, status, rootRef, stopAuto, run, pick, send, onSlotKeys } = s;

  const people = request?.people ?? directory.slice(0, 2);
  const window = request?.window ?? { start: 540, end: 720 };
  const shownSlot = phase === "draft" ? picked : phase === "slots" ? (slots[active] ?? null) : null;
  const busy = shownSlot?.busy ?? null;
  const availTitle =
    phase === "checking" && request
      ? labels.checking.replace("{count}", String(request.people.length + 1))
      : shownSlot
        ? shownSlot.day.label
        : labels.availability;
  const availMeta = request ? `${formatTime(window.start)}–${formatTime(window.end)} ${timeZone}` : timeZone;
  const busyPhase = phase === "reading" || phase === "checking";

  return (
    <div ref={rootRef} className={cn("@container mx-auto w-full max-w-[600px]", props.className)}>
      <div
        onPointerDownCapture={stopAuto}
        onKeyDownCapture={(e) => {
          stopAuto();
          onSlotKeys(e);
        }}
        className="overflow-hidden rounded-[20px] border border-border bg-surface font-[family-name:var(--font-body)] text-[13px] leading-5 tracking-[-0.15px] text-foreground @max-[460px]:rounded-none @max-[460px]:border-0"
      >
        <form
          className="px-3 pt-3"
          onSubmit={(e) => {
            e.preventDefault();
            void run();
          }}
        >
          <div className="flex h-12 items-center gap-2 rounded-[14px] border border-border bg-background ps-3.5 pe-1.5 transition focus-within:border-border-strong">
            <Sparkles size={16} strokeWidth={1.5} className="shrink-0 text-muted" aria-hidden="true" />
            <label className="sr-only" htmlFor="smart-scheduler-query">
              Schedule request
            </label>
            <input
              id="smart-scheduler-query"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={props.placeholder ?? "Find 30 min with Maya next week"}
              className="h-full min-w-0 flex-1 bg-transparent [text-overflow:ellipsis] text-[13px] leading-5 text-foreground outline-none placeholder:text-muted"
            />
            <button
              type="submit"
              aria-label={labels.findTimes}
              aria-busy={busyPhase}
              className="flex h-8 min-w-[114.5px] shrink-0 items-center justify-center gap-2 rounded-xl border border-foreground bg-foreground px-3 @max-[460px]:min-w-0 text-[13px] leading-[18.2px] font-medium text-background outline-none transition focus-visible:ring-2 focus-visible:ring-[var(--focus-outline)]"
            >
              {busyPhase ? (
                <span className="flex w-[88.5px] items-center justify-center @max-[460px]:w-4" aria-hidden="true">
                  <span className="size-4 animate-spin rounded-full border-[1.5px] border-current border-t-transparent" />
                </span>
              ) : (
                <>
                  <ArrowUp size={16} strokeWidth={1.5} aria-hidden="true" />
                  <span className="@max-[460px]:hidden">
                    <bdi dir="auto">{labels.findTimes}</bdi>
                  </span>
                </>
              )}
            </button>
          </div>
        </form>

        <div className="flex h-7 items-center px-4 mt-3">
          {phase === "reading" ? (
            <ReadingHint labels={labels} />
          ) : request && phase !== "idle" ? (
            <Chips request={request} labels={labels} />
          ) : phase === "error" ? (
            <span className="flex items-center gap-1.5 text-[12px] leading-5 text-danger">
              <Sparkles size={14} strokeWidth={1.5} className="shrink-0" aria-hidden="true" />
              <bdi dir="auto">{error}</bdi>
            </span>
          ) : (
            <span className="flex items-center gap-1.5 text-[12px] leading-5 text-muted">
              <Sparkles size={14} strokeWidth={1.5} className="shrink-0" aria-hidden="true" />
              <bdi dir="auto">{labels.idleHint}</bdi>
            </span>
          )}
        </div>

        <div className="mt-3">
          <Availability
            people={people}
            organizer={organizer}
            title={availTitle}
            meta={availMeta}
            window={window}
            busy={busy}
            slot={shownSlot}
            labels={labels}
            skeleton={phase === "idle" || phase === "reading" || phase === "error"}
          />
        </div>

        <div className="relative h-[200px] border-t border-border-subtle">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={phase === "draft" ? "draft" : phase}
              className="absolute inset-0"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={pickTransition(reduced, { duration: 0.16, ease: motionTokens.ease.enter })}
            >
              {phase === "slots" && <SlotList slots={slots} active={active} labels={labels} onHover={setActive} onPick={pick} />}
              {phase === "draft" && picked && request && (
                <Invite
                  slot={picked}
                  organizer={organizer}
                  people={request.people}
                  title={title}
                  onTitle={setTitle}
                  meetLink={meetLink}
                  timeZone={timeZone}
                  labels={labels}
                  sendState={sendState}
                  simulated={simulated}
                  onBack={() => setPhase("slots")}
                  onSend={() => void send()}
                />
              )}
              {phase === "checking" && <SkeletonBody />}
              {(phase === "idle" || phase === "reading" || phase === "error") && <IdleBody labels={labels} />}
              {phase === "empty" && (
                <div className="flex h-full items-center justify-center px-6">
                  <p className="text-center text-[13px] leading-5 text-muted">
                    <bdi dir="auto">No time works in that window. Try a wider range.</bdi>
                  </p>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
        <span className="sr-only" role="status" aria-live="polite">
          {status}
        </span>
      </div>
    </div>
  );
}

export default SmartScheduler;
