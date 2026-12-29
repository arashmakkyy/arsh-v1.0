import { motion } from "motion/react";
import { Check, FileText } from "lucide-react";
import { OwnerMeta } from "./orb";
import { QuoteButton } from "./quote";
import { ActionCheckbox, SendSlot } from "./send";
import { wordsOf, type MeetingSummaryState } from "./use-meeting-summary";
import type { MeetingPoint } from "./types";

/** Summary / Decisions / Action items sections with streamed text. */
export function MeetingNotes({ state }: { state: MeetingSummaryState }) {
  const {
    meeting, labels, reduced, revealed, openQuote, setOpenQuote, done, sends,
    sendTargets, doneCount, attendeeById, send, toggleDone, pointDone,
  } = state;

  let wordCursor = 0;
  const renderText = (point: MeetingPoint) => {
    const words = wordsOf(point.text);
    const start = wordCursor;
    wordCursor += words.length;
    const visible = Math.max(0, Math.min(words.length, revealed - start));
    return (
      <span aria-label={point.text}>
        <span aria-hidden="true">
          {words.slice(0, visible).map((w, i) => (
            <motion.span
              key={i}
              initial={reduced ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.18 }}
            >
              {w}
              {i < words.length - 1 ? " " : ""}
            </motion.span>
          ))}
        </span>
      </span>
    );
  };

  const sectionTitle = "text-xs font-medium leading-[13.2px] text-foreground";
  const renderPoint = (point: MeetingPoint, icon: React.ReactNode) => {
    const speaker = point.quote ? attendeeById.get(point.quote.speakerId) : undefined;
    return (
      <li
        key={point.id}
        className="relative -mx-2 flex items-start gap-2 rounded-xl px-2 py-[5px] transition-colors hover:bg-surface-muted/60"
      >
        <span className="mt-[3px] shrink-0 text-muted" aria-hidden="true">
          {icon}
        </span>
        <span className="min-w-0 flex-1">
          <bdi>{renderText(point)}</bdi>
        </span>
        <span
          className={`transition-opacity duration-200 ${pointDone(point) ? "opacity-100" : "opacity-0"}`}
        >
          <QuoteButton
            point={point}
            speaker={speaker?.a}
            speakerIndex={speaker?.i ?? 0}
            labels={labels}
            openId={openQuote}
            setOpenId={setOpenQuote}
          />
        </span>
      </li>
    );
  };

  return (
    <div className="flex flex-col gap-[18px] px-5 pb-4 pt-4">
      {meeting.summary.length > 0 && (
        <section aria-label={labels.summary} className="flex flex-col gap-1">
          <h3 className={sectionTitle}>{labels.summary}</h3>
          <ul>
            {meeting.summary.map((p) =>
              renderPoint(p, <FileText size={13} strokeWidth={1.5} />),
            )}
          </ul>
        </section>
      )}
      {meeting.decisions.length > 0 && (
        <section aria-label={labels.decisions} className="flex flex-col gap-1">
          <h3 className={sectionTitle}>{labels.decisions}</h3>
          <ul>
            {meeting.decisions.map((p) =>
              renderPoint(p, <Check size={13} strokeWidth={1.5} />),
            )}
          </ul>
        </section>
      )}
      {meeting.actionItems.length > 0 && (
        <section aria-label={labels.actionItems} className="flex flex-col gap-1">
          <div className="flex items-baseline justify-between">
            <h3 className={sectionTitle}>{labels.actionItems}</h3>
            <span className="text-xs text-muted">
              <bdi dir="ltr">{labels.doneOf(doneCount, meeting.actionItems.length)}</bdi>
            </span>
          </div>
          <ul>
            {meeting.actionItems.map((item) => {
              const owner = item.ownerId ? attendeeById.get(item.ownerId) : undefined;
              const speaker = item.quote
                ? attendeeById.get(item.quote.speakerId)
                : undefined;
              const isDone = Boolean(done[item.id]);
              return (
                <li
                  key={item.id}
                  className="relative -mx-2 rounded-xl px-2 py-1.5 transition-colors hover:bg-surface-muted/60"
                >
                  <div className="flex items-start gap-1">
                    <ActionCheckbox
                      item={item}
                      done={isDone}
                      onToggle={() => toggleDone(item)}
                    />
                    <span
                      className={`min-w-0 flex-1 transition-colors duration-200 ${isDone ? "text-muted" : ""}`}
                    >
                      <motion.span
                        animate={{ backgroundSize: isDone ? "100% 1px" : "0% 1px" }}
                        transition={{ duration: reduced ? 0 : 0.28 }}
                        style={{
                          backgroundImage: "linear-gradient(currentColor, currentColor)",
                          backgroundRepeat: "no-repeat",
                          backgroundPosition: "0 58%",
                          boxDecorationBreak: "clone",
                          WebkitBoxDecorationBreak: "clone",
                        }}
                      >
                        <bdi>{renderText(item)}</bdi>
                      </motion.span>
                    </span>
                  </div>
                  <div
                    className={`ms-8 flex items-center gap-2 transition-opacity duration-200 ${pointDone(item) ? "opacity-100" : "opacity-0"}`}
                  >
                    <OwnerMeta
                      owner={owner?.a}
                      ownerIndex={owner?.i ?? 0}
                      due={item.due}
                      labels={labels}
                    />
                    <QuoteButton
                      point={item}
                      speaker={speaker?.a}
                      speakerIndex={speaker?.i ?? 0}
                      labels={labels}
                      openId={openQuote}
                      setOpenId={setOpenQuote}
                      inline
                    />
                    <span className="ms-auto flex items-center gap-0.5">
                      {sendTargets.map((target) => (
                        <SendSlot
                          key={target}
                          item={item}
                          target={target}
                          state={sends[`${item.id}:${target}`] ?? { kind: "idle" }}
                          labels={labels}
                          onSend={() => void send(item, target)}
                        />
                      ))}
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </div>
  );
}
