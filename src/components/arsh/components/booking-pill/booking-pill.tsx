import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CalendarDays, Check, RotateCcw } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";
import { DEFAULT_TIMES, dayList, formatLongDate, formatShortDate, formatTime } from "./dates";
import { DateFace } from "./date-strip";
import { PartyFace } from "./party";
import { focusRing } from "./shared";
import { TicketFace } from "./ticket";
import { TimeFace } from "./time-grid";
import { DEFAULT_LABELS, type BookingPillProps, type BookingStep } from "./types";

const ORDER: BookingStep[] = ["start", "party", "date", "time", "review", "booked"];

export function BookingPill(props: BookingPillProps) {
  const {
    venue, venueDetail, startDate, days = 21, times = DEFAULT_TIMES,
    isAvailable, preferredTime = "19:30", minPartySize = 1, maxPartySize = 12,
    defaultPartySize = 2, onConfirm, onStepChange, hourCycle = 12,
    label = "Book a table", className,
  } = props;
  const labels = { ...DEFAULT_LABELS, ...props.labels };
  const reduced = useReducedMotion();

  const dates = useMemo(() => dayList(startDate, days), [startDate, days]);
  const freeTimes = useCallback(
    (date: string, party: number) =>
      times.filter((t) => (isAvailable ? isAvailable(date, t, party) : true)),
    [times, isAvailable],
  );
  const firstOpenDate = useCallback(
    (party: number) => {
      const i = dates.findIndex((d) => freeTimes(d, party).length > 0);
      return i === -1 ? 0 : i;
    },
    [dates, freeTimes],
  );

  const [step, setStep] = useState<BookingStep>("start");
  const [direction, setDirection] = useState(1);
  const [partySize, setPartySize] = useState(defaultPartySize);
  const [dateIndex, setDateIndex] = useState(() => firstOpenDate(defaultPartySize));
  const [time, setTime] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  const [narrow, setNarrow] = useState(false);
  const faceRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  const date = dates[dateIndex] ?? startDate;
  const available = useMemo(() => new Set(freeTimes(date, partySize)), [date, partySize, freeTimes]);
  const unavailableDates = useMemo(
    () => new Set(dates.filter((d) => freeTimes(d, partySize).length === 0)),
    [dates, partySize, freeTimes],
  );

  const go = useCallback(
    (next: BookingStep) => {
      setDirection(ORDER.indexOf(next) >= ORDER.indexOf(step) ? 1 : -1);
      setStep(next);
      onStepChange?.(next);
    },
    [step, onStepChange],
  );

  useEffect(() => {
    const el = faceRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setSize({ w: el.offsetWidth, h: el.offsetHeight }));
    ro.observe(el);
    return () => ro.disconnect();
  }, [step]);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setNarrow(el.offsetWidth < 480));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const pickTime = useCallback(() => {
    const free = freeTimes(date, partySize);
    if (time && free.includes(time)) return;
    const target = times.indexOf(preferredTime);
    const nearest = [...free].sort(
      (a, b) => Math.abs(times.indexOf(a) - target) - Math.abs(times.indexOf(b) - target),
    )[0];
    setTime(nearest ?? null);
  }, [date, partySize, time, freeTimes, times, preferredTime]);

  const confirm = async () => {
    if (!time || confirming) return;
    setConfirming(true);
    setError(null);
    try {
      if (onConfirm) await onConfirm({ date, time, partySize });
      else await new Promise((r) => setTimeout(r, 900));
      go("booked");
    } catch {
      setError(labels.bookingError);
    } finally {
      setConfirming(false);
    }
  };

  const reset = () => {
    setPartySize(defaultPartySize);
    setDateIndex(firstOpenDate(defaultPartySize));
    setTime(null);
    setError(null);
    go("start");
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key !== "Escape" || confirming) return;
    const back: Partial<Record<BookingStep, BookingStep>> = {
      party: "start", date: "party", time: "date", review: "time",
    };
    const prev = back[step];
    if (prev) go(prev);
  };

  const announcement =
    step === "time"
      ? labels.timesFree(available.size, formatLongDate(date))
      : step === "booked" && time
        ? `Booked a table for ${partySize} at ${venue} on ${formatLongDate(date)} at ${formatTime(time, hourCycle)}`
        : "";

  return (
    <div
      ref={rootRef}
      onKeyDown={onKeyDown}
      className={`flex w-full justify-center [container-type:inline-size] ${className ?? ""}`}
    >
      <motion.div
        role="group"
        tabIndex={0}
        aria-label={`${label} at ${venue}`}
        initial={false}
        animate={size ? { width: size.w, height: size.h } : undefined}
        transition={pickTransition(reduced, motionTokens.spring.gentle)}
        className="relative overflow-hidden rounded-[30px] bg-surface/80 shadow-[inset_0_0_0_1px_var(--border)] backdrop-blur-[24px] backdrop-saturate-[1.6]"
      >
        <AnimatePresence mode="popLayout" initial={false} custom={direction}>
          <motion.div
            key={step}
            ref={faceRef}
            custom={direction}
            initial={reduced ? { opacity: 0 } : { opacity: 0, x: direction * 28, filter: "blur(4px)" }}
            animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, x: direction * -28, filter: "blur(4px)" }}
            transition={{
              ...pickTransition(reduced, motionTokens.spring.responsive),
              delay: reduced ? 0 : 0.04,
            }}
            className="w-max"
          >
            {step === "start" ? (
              <button
                type="button"
                onClick={() => go("party")}
                className={`flex h-[52px] cursor-pointer items-center gap-2 rounded-full px-4 text-sm font-medium ${focusRing}`}
              >
                <CalendarDays className="size-[18px] text-accent" aria-hidden />
                {label}
              </button>
            ) : step === "party" ? (
              <PartyFace
                partySize={partySize}
                min={minPartySize}
                max={maxPartySize}
                labels={labels}
                onChange={setPartySize}
                onBack={() => go("start")}
                onNext={() => go("date")}
              />
            ) : step === "date" ? (
              <DateFace
                dates={dates}
                index={dateIndex}
                unavailable={unavailableDates}
                labels={labels}
                onIndex={setDateIndex}
                onBack={() => go("party")}
                onNext={() => { pickTime(); go("time"); }}
              />
            ) : step === "time" ? (
              <TimeFace
                date={date}
                partySize={partySize}
                times={times}
                available={available}
                selected={time}
                hourCycle={hourCycle}
                narrow={narrow}
                labels={labels}
                onSelect={setTime}
                onBack={() => go("date")}
                onNext={() => go("review")}
              />
            ) : step === "review" && time ? (
              <TicketFace
                venue={venue}
                venueDetail={venueDetail}
                date={date}
                time={time}
                partySize={partySize}
                hourCycle={hourCycle}
                confirming={confirming}
                error={error}
                labels={labels}
                onBack={() => go("time")}
                onConfirm={confirm}
              />
            ) : (
              <div className="flex items-center gap-3 py-2.5 pe-2.5 ps-3">
                <span className="grid size-8 flex-none place-items-center rounded-full bg-[oklch(from_var(--tone-green)_calc(min(l_+_0.02,0.58))_calc(min(c_*_1.375,0.165))_150)] text-white">
                  <Check className="size-[18px]" aria-hidden />
                </span>
                <span className="leading-tight">
                  <span className="block text-[13px] font-medium leading-4">
                    {labels.bookedTitle(partySize)}
                  </span>
                  <span className="block text-xs leading-[15px] text-muted">
                    {formatShortDate(date)}
                    {time ? ` at ${formatTime(time, hourCycle)}` : ""}
                  </span>
                </span>
                <button
                  type="button"
                  aria-label={labels.bookAnother}
                  onClick={reset}
                  className={`grid size-9 flex-none cursor-pointer place-items-center rounded-full text-muted transition-colors hover:bg-surface-muted hover:text-foreground ${focusRing}`}
                >
                  <RotateCcw className="size-4 rtl:-scale-x-100" aria-hidden />
                </button>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </motion.div>
      <p aria-live="polite" className="sr-only">{announcement}</p>
    </div>
  );
}
