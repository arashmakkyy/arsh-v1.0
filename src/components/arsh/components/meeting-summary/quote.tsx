import { useEffect, useId, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { motionTokens } from "../../lib/motion-tokens";
import { FOCUS_RING, Orb } from "./orb";
import {
  formatClock,
  type MeetingAttendee,
  type MeetingPoint,
  type MeetingSummaryLabels,
} from "./types";
export function QuoteButton({
  point,
  speaker,
  speakerIndex,
  labels,
  openId,
  setOpenId,
  inline = false,
}: {
  point: MeetingPoint;
  speaker?: MeetingAttendee;
  speakerIndex: number;
  labels: MeetingSummaryLabels;
  openId: string | null;
  setOpenId: (id: string | null) => void;
  /** Sit inline after the owner/due meta instead of at the row end. */
  inline?: boolean;
}) {
  const quote = point.quote;
  const tipId = useId();
  const [pinned, setPinned] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  const reduced = useReducedMotion();
  const open = openId === point.id;
  useEffect(() => () => window.clearTimeout(timer.current), []);
  if (!quote) return null;
  const time = formatClock(quote.at);
  const show = () => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setOpenId(point.id), 140);
  };
  const hide = () => {
    window.clearTimeout(timer.current);
    if (!pinned) setOpenId(null);
  };
  return (
    <span
      className={`${inline ? "" : "ms-auto"} shrink-0`}
      onMouseEnter={show}
      onMouseLeave={hide}
    >
      <button
        type="button"
        aria-label={labels.quoteAt(time)}
        aria-expanded={open}
        aria-describedby={open ? tipId : undefined}
        onFocus={() => setOpenId(point.id)}
        onBlur={() => {
          setPinned(false);
          setOpenId(null);
        }}
        onClick={() => {
          const next = !pinned;
          setPinned(next);
          setOpenId(next ? point.id : null);
        }}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            setPinned(false);
            setOpenId(null);
          }
        }}
        className={`-my-[3px] flex h-7 cursor-pointer items-center rounded-lg px-3 text-xs tabular-nums text-[var(--ms-accent)] transition-colors hover:bg-surface-muted ${open ? "bg-surface-muted" : ""} ${FOCUS_RING}`}
      >
        <bdi dir="ltr">{time}</bdi>
      </button>
      {open && (
        <motion.span
          id={tipId}
          role="tooltip"
          initial={reduced ? { opacity: 0 } : { opacity: 0, y: 3 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.16, ease: motionTokens.ease.enter }}
          className="absolute start-[35px] top-[calc(100%+2px)] z-40 block w-[min(440px,calc(100%-70px))] rounded-2xl border border-border-subtle bg-surface p-3.5 shadow-floating"
        >
          <span className="flex items-center gap-2">
            {speaker && <Orb attendee={speaker} index={speakerIndex} size={20} />}
            <bdi className="text-[13px] font-medium leading-[18px] text-foreground">
              {speaker?.name}
            </bdi>
            <bdi dir="ltr" className="ms-auto text-xs tabular-nums text-muted">
              {time}
            </bdi>
          </span>
          <span className="mt-1.5 block text-[13px] leading-5 text-secondary">
            <bdi>“{quote.text}”</bdi>
          </span>
        </motion.span>
      )}
    </span>
  );
}
