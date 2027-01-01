import { motion, useReducedMotion } from "motion/react";
import { CalendarDays, Check, ChevronLeft, ChevronRight, Copy, Sparkles, TriangleAlert } from "lucide-react";
import { GoogleMeetLogo } from "./brand-icons";
import { cn } from "./cn";
import { formatRange } from "./data";
import { pickTransition } from "./motion";
import { AvatarStack, Shimmer } from "./parts";
import type { SchedulerPerson, SlotSuggestion, SmartSchedulerLabels } from "./types";

interface SlotListProps {
  slots: SlotSuggestion[];
  active: number;
  labels: SmartSchedulerLabels;
  onHover: (i: number) => void;
  onPick: (slot: SlotSuggestion) => void;
}

export function SlotList({ slots, active, labels, onHover, onPick }: SlotListProps) {
  const reduced = useReducedMotion();
  return (
    <div className="relative h-full p-2">
      <motion.div
        aria-hidden="true"
        className="absolute inset-x-2 top-2 h-14 rounded-[14px] bg-surface-muted"
        initial={false}
        animate={{ y: active * 60 }}
        transition={pickTransition(reduced, { type: "spring", stiffness: 420, damping: 42, mass: 0.9 })}
      />
      <ul className="relative flex flex-col gap-1">
        {slots.map((slot, i) => {
          const conflict = slot.conflicts.length > 0;
          return (
            <li key={slot.id}>
              <button
                type="button"
                data-slot={i}
                onMouseEnter={() => onHover(i)}
                onFocus={() => onHover(i)}
                onClick={() => onPick(slot)}
                className="flex h-14 w-full items-center gap-3 rounded-[14px] ps-2 pe-3 text-start outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-outline)] focus-visible:ring-inset"
              >
                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="flex items-center gap-2 text-[13px] leading-5">
                    <span className="shrink-0 font-medium text-foreground">
                      <bdi dir="ltr">{slot.day.label}</bdi>
                    </span>
                    <span className="truncate text-secondary tabular-nums">
                      <bdi dir="ltr">{formatRange(slot.start, slot.end)}</bdi>
                    </span>
                  </span>
                  <span className="flex items-center gap-1.5 text-[12px] leading-5 text-muted">
                    {conflict ? (
                      <TriangleAlert size={14} strokeWidth={1.5} className="shrink-0 text-warning" aria-hidden="true" />
                    ) : (
                      <Check size={14} strokeWidth={1.5} className="shrink-0 text-success" aria-hidden="true" />
                    )}
                    <span className="truncate">
                      <bdi dir="auto">{slot.reason}</bdi>
                    </span>
                  </span>
                </span>
                <span className="flex shrink-0 items-center gap-2 text-[13px] leading-5 text-foreground">
                  {i === 0 && (
                    <span className="@max-[460px]:hidden">
                      <bdi dir="auto">{labels.best}</bdi>
                    </span>
                  )}
                  <ChevronRight
                    size={16}
                    strokeWidth={1.5}
                    aria-hidden="true"
                    className={cn(
                      "text-muted transition duration-200 rtl:-scale-x-100",
                      active === i ? "translate-x-0 opacity-100" : "-translate-x-0.5 opacity-0",
                    )}
                  />
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

interface InviteProps {
  slot: SlotSuggestion;
  organizer: SchedulerPerson;
  people: SchedulerPerson[];
  title: string;
  onTitle: (t: string) => void;
  meetLink: string;
  timeZone: string;
  labels: SmartSchedulerLabels;
  sendState: "idle" | "sending" | "sent" | "error";
  simulated: boolean;
  onBack: () => void;
  onSend: () => void;
}

export function Invite(p: InviteProps) {
  const { labels } = p;
  const names = p.people.map((x) => x.name).join(", ");
  return (
    <div className="flex h-full flex-col px-4 py-3">
      <input
        value={p.title}
        onChange={(e) => p.onTitle(e.target.value)}
        aria-label="Invite title"
        className="-mx-2 h-8 rounded-[10px] bg-transparent px-2 text-[13px] leading-5 font-medium text-foreground outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-outline)]"
      />
      <ul className="mt-1 flex flex-col gap-1.5 text-[12px] leading-5 text-secondary">
        <li className="flex h-[26px] items-center gap-2">
          <CalendarDays size={14} strokeWidth={1.5} className="shrink-0 text-muted" aria-hidden="true" />
          <span className="min-w-0 truncate">
            <bdi dir="ltr">
              {p.slot.day.label} <span className="text-muted">·</span> {formatRange(p.slot.start, p.slot.end)} {p.timeZone}
            </bdi>
          </span>
        </li>
        <li className="flex h-[26px] items-center gap-2">
          <GoogleMeetLogo size={14} className="shrink-0" />
          <span className="min-w-0 flex-1 truncate">
            <bdi dir="ltr">{p.meetLink}</bdi>
          </span>
          <CopyButton labels={labels} text={p.meetLink} />
        </li>
        <li className="flex h-[26px] items-center gap-2">
          <AvatarStack people={[...p.people, p.organizer]} />
          <span className="min-w-0 truncate">
            <bdi dir="auto">
              {names} <span className="text-muted">{labels.andYou}</span>
            </bdi>
          </span>
        </li>
      </ul>
      <div className="mt-auto flex items-center gap-2 pt-4">
        <button
          type="button"
          onClick={p.onBack}
          className="-ms-2.5 flex h-8 shrink-0 items-center gap-2 rounded-xl border border-transparent px-3 text-[13px] leading-[18.2px] font-medium text-secondary outline-none transition hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-[var(--focus-outline)]"
        >
          <ChevronLeft size={16} strokeWidth={1.5} className="rtl:-scale-x-100" aria-hidden="true" />
          <bdi dir="auto">{labels.back}</bdi>
        </button>
        <span className="min-w-0 flex-1 truncate text-end text-[13px] leading-5 text-secondary" aria-hidden="true">
          {p.sendState === "sent" && p.simulated ? <bdi dir="auto">{labels.simulated}</bdi> : null}
          {p.sendState === "error" ? <bdi dir="auto">{labels.couldntSend}</bdi> : null}
        </span>
        <button
          type="button"
          onClick={p.onSend}
          disabled={p.sendState === "sending" || p.sendState === "sent"}
          className="flex h-8 w-28 shrink-0 items-center justify-center gap-2 rounded-xl border border-foreground bg-foreground px-3 text-[13px] leading-[18.2px] font-medium text-background outline-none transition focus-visible:ring-2 focus-visible:ring-[var(--focus-outline)] disabled:opacity-100"
        >
          {p.sendState === "sent" ? (
            <>
              <Check size={16} strokeWidth={1.5} aria-hidden="true" />
              <bdi dir="auto">{labels.sent}</bdi>
            </>
          ) : p.sendState === "sending" ? (
            <span className="size-4 animate-spin rounded-full border-[1.5px] border-current border-t-transparent" aria-hidden="true" />
          ) : (
            <bdi dir="auto">{labels.sendInvite}</bdi>
          )}
        </button>
      </div>
    </div>
  );
}

function CopyButton({ labels, text }: { labels: SmartSchedulerLabels; text: string }) {
  return (
    <button
      type="button"
      aria-label={labels.copyLink}
      onClick={() => {
        void navigator.clipboard?.writeText(text).catch(() => undefined);
      }}
      className="-me-2 flex size-8 shrink-0 items-center justify-center rounded-xl border border-transparent text-secondary outline-none transition hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-[var(--focus-outline)]"
    >
      <Copy size={16} strokeWidth={1.5} aria-hidden="true" />
    </button>
  );
}

export function SkeletonBody() {
  const widths = ["62%", "48%", "36%"];
  return (
    <div className="flex h-full flex-col gap-1 p-2" aria-hidden="true">
      {widths.map((w, i) => (
        <div key={i} className="flex h-14 flex-col justify-center gap-2 ps-2">
          <span className="h-2.5 rounded-full bg-surface-muted" style={{ width: w }} />
          <span className="h-2.5 rounded-full bg-surface-muted" style={{ width: `calc(${w} - 14%)` }} />
        </div>
      ))}
    </div>
  );
}

export function IdleBody({ labels }: { labels: SmartSchedulerLabels }) {
  return (
    <div className="flex h-full items-center justify-center px-6">
      <p className="text-center text-[13px] leading-5 text-muted">
        <bdi dir="auto">{labels.idleBody}</bdi>
      </p>
    </div>
  );
}

export function ReadingHint({ labels }: { labels: SmartSchedulerLabels }) {
  return (
    <span className="flex items-center gap-1.5 text-[12px] leading-5">
      <Sparkles size={14} strokeWidth={1.5} className="shrink-0 text-muted" aria-hidden="true" />
      <Shimmer text={labels.reading} />
    </span>
  );
}
