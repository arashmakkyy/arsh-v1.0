import { motion, useReducedMotion } from "motion/react";
import { CalendarDays, Clock, Sun } from "lucide-react";
import { GoogleCalendarMark, OutlookLogo } from "./brand-icons";
import { cn } from "./cn";
import { formatRange, formatTime } from "./data";
import { motionTokens, pickTransition } from "./motion";
import type { ScheduleRequest, SchedulerPerson, SlotSuggestion, SmartSchedulerLabels } from "./types";

export function Orb({ person, size = 20, ring = false }: { person: SchedulerPerson; size?: number; ring?: boolean }) {
  if (person.avatar) {
    return <img src={person.avatar} alt="" width={size} height={size} className="shrink-0 rounded-full object-cover" style={{ width: size, height: size }} />;
  }
  return (
    <span
      aria-hidden="true"
      className="relative shrink-0 rounded-full"
      style={{
        width: size,
        height: size,
        background: person.orb ?? "radial-gradient(circle at 32% 26%, var(--surface-muted), var(--text-muted))",
        boxShadow: ring
          ? "inset 0 0 0 1px oklch(30% 0.05 260 / 0.18), inset -2px -2px 4px oklch(30% 0.08 260 / 0.16), inset 2px 3px 5px oklch(100% 0 0 / 0.35), 0 0 0 1.5px var(--surface-muted)"
          : "inset 0 0 0 1px oklch(30% 0.05 260 / 0.18), inset -2px -2px 4px oklch(30% 0.08 260 / 0.16), inset 2px 3px 5px oklch(100% 0 0 / 0.35)",
      }}
    />
  );
}

export function AvatarStack({ people, size = 16 }: { people: SchedulerPerson[]; size?: number }) {
  return (
    <span className="flex shrink-0 items-center" aria-hidden="true">
      {people.map((p, i) => (
        <span key={p.id} className={cn("flex", i > 0 && "-ms-1")} style={{ zIndex: i + 1 }}>
          <Orb person={p} size={size} ring />
        </span>
      ))}
    </span>
  );
}

function CalendarMark({ person }: { person: SchedulerPerson }) {
  if (person.calendar === "outlook") return <OutlookLogo size={14} className="shrink-0" />;
  if (person.calendar === "google") return <GoogleCalendarMark size={14} className="shrink-0" />;
  return null;
}

const chipClass =
  "flex h-7 shrink-0 items-center gap-1.5 rounded-full border border-border-subtle bg-surface-muted px-2.5 text-[12px] leading-5 text-foreground";

const chipVariants = {
  hidden: { opacity: 0, y: 2 },
  show: { opacity: 1, y: 0, transition: { duration: 0.22, ease: motionTokens.ease.enter } },
};

export function Chips({ request, labels }: { request: ScheduleRequest; labels: SmartSchedulerLabels }) {
  const reduced = useReducedMotion();
  const items = [
    <motion.li key="dur" variants={chipVariants} className={chipClass}>
      <Clock size={14} strokeWidth={1.5} className="shrink-0 text-muted @max-[460px]:hidden" aria-hidden="true" />
      <bdi dir="ltr">{request.duration} min</bdi>
    </motion.li>,
    <motion.li key="people" variants={chipVariants} className={cn(chipClass, "ps-[5px] @max-[400px]:pe-1.5")}>
      <AvatarStack people={request.people} />
      <span className="truncate @max-[400px]:hidden">
        <bdi dir="ltr">{request.people.map((p) => p.name.split(" ")[0]).join(", ")}</bdi>
      </span>
    </motion.li>,
    <motion.li key="range" variants={chipVariants} className={chipClass}>
      <CalendarDays size={14} strokeWidth={1.5} className="shrink-0 text-muted @max-[460px]:hidden" aria-hidden="true" />
      <bdi dir="ltr">{request.range.label}</bdi>
      <span className="ps-[1px] text-muted tabular-nums @max-[460px]:hidden">
        <bdi dir="ltr">· {request.range.detail}</bdi>
      </span>
    </motion.li>,
    <motion.li key="window" variants={chipVariants} className={chipClass}>
      <Sun size={14} strokeWidth={1.5} className="shrink-0 text-muted @max-[460px]:hidden" aria-hidden="true" />
      <bdi dir="ltr">{request.window.label}</bdi>
      <span className="text-muted tabular-nums tracking-[-0.015em] @max-[460px]:hidden">
        <bdi dir="ltr">· {formatTime(request.window.start)}–{formatTime(request.window.end)}</bdi>
      </span>
    </motion.li>,
  ];
  return (
    <motion.ul
      aria-label={labels.understood}
      className="flex items-center gap-1.5 overflow-hidden"
      initial={reduced ? false : "hidden"}
      animate="show"
      variants={{ hidden: {}, show: { transition: { staggerChildren: 0.04 } } }}
    >
      {items}
    </motion.ul>
  );
}

export function Shimmer({ text }: { text: string }) {
  const reduced = useReducedMotion();
  return (
    <motion.span
      className="bg-clip-text text-transparent"
      style={{
        backgroundImage:
          "linear-gradient(100deg, var(--text-muted) 35%, var(--foreground) 50%, var(--text-muted) 65%)",
        backgroundSize: "220% 100%",
      }}
      animate={reduced ? { backgroundPosition: "50% 0%" } : { backgroundPosition: ["110% 0%", "-10% 0%"] }}
      transition={reduced ? { duration: 0 } : { duration: 1.4, repeat: Infinity, ease: "linear" }}
    >
      <bdi dir="auto">{text}</bdi>
    </motion.span>
  );
}

interface AvailabilityProps {
  people: SchedulerPerson[];
  organizer: SchedulerPerson;
  title: string;
  meta: string;
  window: { start: number; end: number };
  busy: Record<string, { start: number; end: number; title: string; tentative?: boolean }[]> | null;
  slot: SlotSuggestion | null;
  labels: SmartSchedulerLabels;
  skeleton?: boolean;
}

export function Availability({ people, organizer, title, meta, window, busy, slot, labels, skeleton }: AvailabilityProps) {
  const reduced = useReducedMotion();
  const span = window.end - window.start;
  const rows = [organizer, ...people];
  const ticks: number[] = [];
  for (let t = window.start; t <= window.end; t += 60) ticks.push(t);
  return (
    <section aria-label={labels.availability} className="border-t border-border-subtle px-4 pt-[14px] pb-3 @max-[460px]:pb-[11px]">
      <div className="flex items-center gap-3">
        <span className="min-w-0 flex-1 truncate text-[13px] leading-5 font-medium text-foreground">
          <bdi dir="auto">{title}</bdi>
        </span>
        <span className="shrink-0 text-[12px] leading-5 text-muted tabular-nums">
          <bdi dir="ltr">{meta}</bdi>
        </span>
      </div>
      <div className="relative mt-2.5 flex flex-col gap-2">
        {rows.map((person) => {
          const blocks = busy?.[person.id] ?? [];
          const label = skeleton
            ? undefined
            : blocks.length
              ? `${person.name}: ${blocks.map((b) => `${b.title} ${formatRange(b.start, b.end)}${b.tentative ? " (tentative)" : ""}`).join(", ")}`
              : `${person.name}: free`;
          return (
            <div key={person.id} className="flex h-6 items-center gap-2">
              <div className="flex w-24 shrink-0 items-center gap-2 @max-[460px]:w-[84px]">
                {skeleton ? (
                  <>
                    <span className="size-5 shrink-0 rounded-full bg-surface-muted" />
                    <span className="h-2.5 w-9 rounded-full bg-surface-muted" />
                  </>
                ) : (
                  <>
                    <Orb person={person} size={20} />
                    <span className="truncate text-[12px] leading-5 text-foreground">
                      <bdi dir="auto">{person.id === organizer.id ? labels.you : person.name.split(" ")[0]}</bdi>
                    </span>
                    <CalendarMark person={person} />
                  </>
                )}
              </div>
              <div
                role={skeleton ? undefined : "img"}
                aria-label={label}
                className="relative h-6 min-w-0 flex-1 rounded-lg bg-surface-muted"
              >
                {!skeleton &&
                  blocks
                    .filter((b) => b.end > window.start && b.start < window.end)
                    .map((b, i) => {
                      const left = ((Math.max(b.start, window.start) - window.start) / span) * 100;
                      const width = ((Math.min(b.end, window.end) - Math.max(b.start, window.start)) / span) * 100;
                      return (
                        <motion.span
                          key={`${b.title}-${i}`}
                          title={`${b.title} · ${formatRange(b.start, b.end)}`}
                          initial={reduced ? false : { opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={pickTransition(reduced, { duration: 0.22, ease: motionTokens.ease.enter })}
                          className={cn(
                            "absolute top-[3px] h-[18px] rounded-[5px]",
                            b.tentative
                              ? "border border-dashed border-[color:color-mix(in_oklab,var(--warning)_80%,transparent)] bg-[color:color-mix(in_oklab,var(--warning)_16%,transparent)]"
                              : "bg-[color:color-mix(in_oklab,var(--text-muted)_34%,transparent)]",
                          )}
                          style={{ insetInlineStart: `calc(${left}% + 1px)`, width: `calc(${width}% - 2px)` }}
                        />
                      );
                    })}
              </div>
            </div>
          );
        })}
        {slot && !skeleton && (
          <div className="pointer-events-none absolute inset-y-[-3px] end-0 start-[104px] @max-[460px]:start-[92px]" aria-hidden="true">
            <motion.span
              className="absolute inset-y-0 rounded-[9px] border border-accent-strong bg-[color:color-mix(in_oklab,var(--accent)_7%,transparent)]"
              initial={false}
              animate={{
                insetInlineStart: `${((slot.start - window.start) / span) * 100}%`,
                width: `${((slot.end - slot.start) / span) * 100}%`,
              }}
              transition={pickTransition(reduced, { type: "spring", stiffness: 420, damping: 42, mass: 0.9 })}
            />
          </div>
        )}
      </div>
      <div className="relative mt-1.5 ms-[104px] h-4 text-[12px] leading-4 text-muted tabular-nums @max-[460px]:ms-[92px]" aria-hidden="true">
        {ticks.map((t, i) => {
          const pct = ((t - window.start) / span) * 100;
          return (
            <span key={t} className="absolute w-0" style={{ insetInlineStart: `${pct}%` }}>
              <span
                className={cn(
                  "block w-max whitespace-nowrap",
                  i === ticks.length - 1
                    ? "-translate-x-full rtl:translate-x-full"
                    : i > 0
                      ? "-translate-x-1/2 rtl:translate-x-1/2"
                      : "",
                )}
              >
                <bdi dir="ltr">{formatTime(t)}</bdi>
              </span>
            </span>
          );
        })}
      </div>
    </section>
  );
}

