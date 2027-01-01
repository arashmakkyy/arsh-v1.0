import {
  AnimatePresence,
  MotionConfig,
  motion,
  useReducedMotion,
} from "motion/react";
import { ChevronDown } from "lucide-react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";
import { NowPlayingLevels, PlayButton, SkipButton, Waveform } from "./parts";
import { DEFAULT_LABELS, formatTime, type NowPlayingProps } from "./types";
import { usePlayer } from "./use-player";

export function NowPlaying(props: NowPlayingProps) {
  const { label = "Now playing", labels: overrides, className } = props;
  const labels = { ...DEFAULT_LABELS, ...overrides };
  const reduced = useReducedMotion();
  const player = usePlayer(props);
  const { expanded, narrow, index, playing, track, shownTime, direction } =
    player;
  if (!track) return null;
  const playLabel = `${playing ? labels.pause : labels.play} ${track.title}`;

  const artwork = (large: boolean) => (
    <AnimatePresence initial={false} mode="popLayout">
      <motion.img
        key={track.id}
        src={track.artwork}
        alt={track.artworkAlt ?? ""}
        draggable={false}
        initial={
          reduced
            ? { opacity: 0 }
            : {
                x: direction * (large ? 48 : 16),
                opacity: 0,
                filter: "blur(6px)",
              }
        }
        animate={{ x: 0, opacity: 1, filter: "blur(0px)" }}
        exit={
          reduced
            ? { opacity: 0 }
            : {
                x: direction * (large ? -48 : -16),
                opacity: 0,
                filter: "blur(6px)",
              }
        }
        transition={pickTransition(reduced, motionTokens.spring.gentle)}
        className="absolute inset-0 size-full object-cover"
      />
    </AnimatePresence>
  );

  return (
    <MotionConfig reducedMotion="user">
      <section
        aria-label={label}
        className={`w-[min(100%,21rem)] font-sans text-foreground ${className ?? ""}`}
        onKeyDown={(event) => {
          if (event.key === "Escape" && expanded) {
            player.toggleExpanded(false);
          }
        }}
      >
        <p aria-live="polite" className="sr-only">
          {track.title} by {track.artist},{" "}
          {playing ? labels.playing : labels.paused}
        </p>
        <motion.div
          initial={false}
          animate={{
            height: expanded ? (narrow ? 410 : 402) : 66,
            borderRadius: expanded ? 24 : 22,
          }}
          transition={pickTransition(reduced, motionTokens.spring.gentle)}
          className="relative overflow-hidden border border-border bg-surface shadow-[0_1px_2px_oklch(0%_0_0/0.04),0_12px_32px_oklch(0%_0_0/0.06)] max-sm:border-0 max-sm:bg-transparent max-sm:shadow-none"
        >
          <div
            aria-hidden={expanded}
            inert={expanded}
            className={`absolute inset-x-0 top-0 flex h-[66px] items-center gap-3 px-[11px] transition-[opacity,visibility] duration-200 ${
              expanded ? "pointer-events-none invisible opacity-0" : "visible opacity-100"
            }`}
          >
            <button
              ref={player.expandRef}
              type="button"
              aria-expanded={expanded}
              aria-label={`${labels.expand}, ${track.title} by ${track.artist}`}
              onClick={() => player.toggleExpanded(true)}
              className="absolute inset-y-0 start-0 w-[226px] max-w-[calc(100%-108px)] rounded-[21px] outline-none focus-visible:ring-2 focus-visible:ring-accent"
            />
            <span className="relative size-11 shrink-0 overflow-hidden rounded-xl bg-surface-muted">
              {artwork(false)}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[13px] font-medium leading-[19px]">
                <bdi>{track.title}</bdi>
              </span>
              <span className="block truncate text-xs leading-[17px] text-muted">
                <bdi>{track.artist}</bdi>
              </span>
            </span>
            <NowPlayingLevels playing={playing} className="shrink-0" />
            <PlayButton
              playing={playing}
              size={44}
              label={playLabel}
              onClick={() => player.setPlaying(!playing)}
            />
            <SkipButton
              direction="next"
              label={labels.next}
              onClick={() => player.goTo(index + 1, 1)}
              className="max-[359px]:hidden"
            />
            <span
              aria-hidden="true"
              className="absolute bottom-[2px] start-[19px] end-[19px] h-[2px] overflow-hidden rounded-full bg-foreground/10"
            >
              <span
                className="block h-full rounded-full bg-accent dark:bg-[oklch(from_var(--accent)_max(l,min(calc(l+0.08),0.63))_c_h)]"
                style={{
                  width: `${track.duration ? (shownTime / track.duration) * 100 : 0}%`,
                }}
              />
            </span>
          </div>

          <div
            aria-hidden={!expanded}
            inert={!expanded}
            className={`absolute inset-x-0 top-0 px-[13px] pt-[13px] transition-[opacity,visibility] duration-200 ${
              expanded ? "visible opacity-100" : "pointer-events-none invisible opacity-0"
            }`}
          >
            <motion.div
              drag={expanded && !reduced ? "y" : false}
              dragConstraints={{ top: 0, bottom: 0 }}
              dragElastic={{ top: 0.12, bottom: 0.55 }}
              onDragEnd={(_, info) => {
                if (info.offset.y > 70 || info.velocity.y > 500) {
                  player.toggleExpanded(false);
                }
              }}
              className="relative h-[192px] touch-none overflow-hidden rounded-2xl bg-surface-muted"
            >
              {artwork(true)}
              <button
                ref={player.collapseRef}
                type="button"
                aria-expanded={expanded}
                aria-label={labels.collapse}
                onClick={() => player.toggleExpanded(false)}
                className="absolute end-2 top-2 grid size-11 place-items-center rounded-full bg-surface text-foreground shadow-[0_1px_4px_oklch(0%_0_0/0.12)] outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <ChevronDown size={18} strokeWidth={1.5} />
              </button>
            </motion.div>
            <div className="px-1 pt-3">
              <h3 className="truncate text-[15px] font-medium leading-4">
                <bdi>{track.title}</bdi>
              </h3>
              <p className="truncate text-[13px] leading-[19px] text-muted">
                <bdi>{track.artist}</bdi>
              </p>
            </div>
            <div className="px-1 pt-3">
              <Waveform
                time={shownTime}
                duration={track.duration}
                label={labels.position}
                onScrub={player.setScrub}
                onSeek={player.seek}
              />
              <div
                dir="ltr"
                className="flex justify-between pt-1.5 text-xs leading-[17px] text-muted tabular-nums"
              >
                <span>{formatTime(shownTime)}</span>
                <span>−{formatTime(track.duration - shownTime)}</span>
              </div>
              <div className="flex items-center justify-center gap-7 pt-3">
                <SkipButton
                  direction="previous"
                  label={labels.previous}
                  onClick={player.previous}
                />
                <PlayButton
                  playing={playing}
                  size={52}
                  label={playLabel}
                  onClick={() => player.setPlaying(!playing)}
                />
                <SkipButton
                  direction="next"
                  label={labels.next}
                  onClick={() => player.goTo(index + 1, 1)}
                />
              </div>
            </div>
          </div>
        </motion.div>
      </section>
    </MotionConfig>
  );
}

export { NowPlayingLevels } from "./parts";
export type {
  NowPlayingLabels,
  NowPlayingProps,
  NowPlayingTrack,
} from "./types";
