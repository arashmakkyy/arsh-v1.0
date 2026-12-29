import { AnimatePresence, motion } from "motion/react";
import { ACCENT_FILL, cn } from "./cn";
import { MOMENT_META, SectionHead } from "./parts";
import { formatClock, type CallMoment, type CallSpeaker, type MomentType } from "./types";
import { ClipPlayer } from "./clip-player";
import type { ClipStatus } from "./use-call";

const TYPES: MomentType[] = ["pricing", "competitor", "objection"];

interface Props {
  moments: CallMoment[];
  moment: CallMoment;
  speakers: CallSpeaker[];
  duration: number;
  status: ClipStatus;
  second: number;
  progressRef: React.RefObject<number>;
  reduced: boolean;
  onSelect: (m: CallMoment) => void;
  onTogglePlay: () => void;
  onSeek: (seconds: number) => void;
}

export function Moments(p: Props) {
  const speaker = p.speakers.find((s) => s.id === p.moment.speakerId);
  const meta = MOMENT_META[p.moment.type];
  const fill = Math.min(100, (p.moment.at / p.duration) * 100);

  const onMarkerKey = (e: React.KeyboardEvent, index: number) => {
    const last = p.moments.length - 1;
    const next =
      e.key === "ArrowRight" || e.key === "ArrowDown" ? Math.min(last, index + 1)
      : e.key === "ArrowLeft" || e.key === "ArrowUp" ? Math.max(0, index - 1)
      : e.key === "Home" ? 0
      : e.key === "End" ? last
      : -1;
    const target = next >= 0 ? p.moments[next] : undefined;
    if (target) {
      e.preventDefault();
      p.onSelect(target);
      document.getElementById(`call-moment-${target.id}`)?.focus();
    }
  };

  return (
    <div className="border-t border-border-subtle px-6 py-4 @max-[460px]:px-4">
      <SectionHead title="Key moments" meta={<bdi dir="ltr">{p.moments.length} flagged</bdi>} />
      <div className="relative mt-1 h-8" role="radiogroup" aria-label="Key moments">
        <span className="absolute inset-x-0 top-1/2 h-0.5 -translate-y-1/2 rounded-full bg-border" aria-hidden="true" />
        <motion.span
          aria-hidden="true"
          className={cn("absolute top-1/2 h-0.5 -translate-y-1/2 rounded-full", ACCENT_FILL)}
          animate={{ width: `${fill}%` }}
          transition={{ duration: p.reduced ? 0 : 0.24, ease: "easeOut" }}
          style={{ insetInlineStart: 0 }}
        />
        {p.moments.map((m, i) => {
          const Icon = MOMENT_META[m.type].Icon;
          const selected = m.id === p.moment.id;
          const who = p.speakers.find((s) => s.id === m.speakerId)?.name ?? "";
          return (
            <button
              key={m.id}
              id={`call-moment-${m.id}`}
              type="button"
              role="radio"
              aria-checked={selected}
              aria-label={`${MOMENT_META[m.type].label} at ${formatClock(m.at)}, ${who}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => p.onSelect(m)}
              onKeyDown={(e) => onMarkerKey(e, i)}
              className="absolute top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
              style={{
                insetInlineStart: `clamp(0px, calc(${Math.min(100, (m.at / p.duration) * 100)}% - 20px), calc(100% - 40px))`,
              }}
            >
              <span
                className={cn(
                  "grid size-6 place-items-center rounded-full border transition-colors",
                  selected
                    ? cn(ACCENT_FILL, "border-transparent text-white")
                    : "border-border bg-surface text-secondary",
                )}
              >
                <Icon size={12} aria-hidden="true" />
              </span>
            </button>
          );
        })}
      </div>
      <div className="flex items-center justify-between gap-3 text-xs leading-4 text-muted tabular-nums">
        <span>00:00</span>
        <span className="flex gap-3 @max-[460px]:hidden">
          {TYPES.map((t) => {
            const Icon = MOMENT_META[t].Icon;
            return (
              <span key={t} className="flex items-center gap-1">
                <Icon size={12} aria-hidden="true" />
                {MOMENT_META[t].label}
              </span>
            );
          })}
        </span>
        <span>{formatClock(p.duration)}</span>
      </div>

      <div className="mt-3 rounded-lg border border-border-subtle bg-surface-muted/55 p-3">
        <div className="grid">
          <AnimatePresence mode="wait" initial={false}>
            <motion.figure
              key={p.moment.id}
              initial={p.reduced ? false : { opacity: 0, y: 2 }}
              animate={{ opacity: 1, y: 0 }}
              exit={p.reduced ? undefined : { opacity: 0, transition: { duration: 0.1 } }}
              transition={{ duration: 0.16, ease: "easeOut" }}
              className="min-h-[52px]"
            >
              <figcaption className="flex items-center gap-2">
                {speaker?.avatar}
                <span className="text-[13px] font-medium text-foreground">
                  <bdi dir="ltr">{speaker?.name}</bdi>
                </span>
                {speaker?.title ? (
                  <span className="truncate text-xs text-muted @max-[460px]:hidden">
                    <bdi dir="ltr">{speaker.title}</bdi>
                  </span>
                ) : null}
                <span className="ms-auto flex shrink-0 items-center gap-1 text-xs text-secondary tabular-nums">
                  <meta.Icon size={12} aria-hidden="true" />
                  <bdi dir="ltr">
                    {meta.label} · {formatClock(p.moment.at)}
                  </bdi>
                </span>
              </figcaption>
              <blockquote className="mt-2 text-[13px] leading-5 text-foreground" dir="auto">
                “{p.moment.quote}”
              </blockquote>
            </motion.figure>
          </AnimatePresence>
        </div>

        <ClipPlayer
          moment={p.moment}
          status={p.status}
          second={p.second}
          progressRef={p.progressRef}
          reduced={p.reduced}
          onTogglePlay={p.onTogglePlay}
          onSeek={p.onSeek}
        />
      </div>
    </div>
  );
}
