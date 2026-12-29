"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import * as Tooltip from "@radix-ui/react-tooltip";
import { AnimatePresence, motion } from "motion/react";
import { ClaudeLogo } from "../../lib/brand-icons";
import { DEFAULT_VOICES, SAMPLE_TEXT, splitParagraphs } from "./engine";
import { DefaultActions, PlayButton, StopButton } from "./parts";
import { MiddleSlot, Scrub, SpeedButton, VoiceMenu } from "./player-parts";
import { useSpeech } from "./use-speech";
import type { SpeechPlayerProps } from "./types";

export function SpeechPlayer(props: SpeechPlayerProps) {
  const {
    text, voices, author, actions, autoPlay, variant = "card", labels = {}, className,
  } = props;
  const isSample = text === undefined;
  const resolvedText = text ?? SAMPLE_TEXT;
  const resolvedVoices = voices?.length ? voices : DEFAULT_VOICES;
  const speech = useSpeech({ ...props, resolvedText, resolvedVoices, isSample });
  const { open, status, wordIndex, reduced } = speech;
  const paragraphs = useMemo(() => splitParagraphs(resolvedText), [resolvedText]);
  const rootRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const wordRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const readRef = useRef<HTMLButtonElement>(null);
  const playRef = useRef<HTMLButtonElement>(null);
  const replyId = useId();
  const [highlight, setHighlight] = useState({ x: 0, y: 0, w: 0, line: -1, show: false, cut: true });

  const resolvedAuthor =
    author === null ? null
    : author ?? (isSample ? { name: "Claude Sonnet 5.5", mark: <ClaudeLogo size={16} /> } : null);
  const shouldAutoPlay = autoPlay ?? isSample;

  useEffect(() => {
    if (!shouldAutoPlay || !rootRef.current) return;
    const el = rootRef.current;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          speech.autoplay();
          observer.disconnect();
        }
      },
      { threshold: 0.35 },
    );
    observer.observe(el);
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shouldAutoPlay]);

  useEffect(() => {
    const measure = () => {
      const word = wordRefs.current[wordIndex];
      const box = textRef.current;
      if (!word || !box || !open || status === "finished" || status === "idle" || status === "failed") {
        setHighlight((h) => ({ ...h, show: false }));
        return;
      }
      const wr = word.getBoundingClientRect();
      const br = box.getBoundingClientRect();
      const line = Math.round(wr.top - br.top);
      const rtl = getComputedStyle(box).direction === "rtl";
      setHighlight((h) => ({
        x: rtl ? -(br.right - wr.right - 3) : wr.left - br.left - 3,
        y: wr.top - br.top - 1,
        w: wr.width + 6,
        line,
        show: true,
        cut: !h.show || h.line !== line,
      }));
    };
    measure();
    const observer = new ResizeObserver(measure);
    if (textRef.current) observer.observe(textRef.current);
    return () => observer.disconnect();
  }, [wordIndex, open, status]);

  const readAloud = () => {
    speech.readAloud();
    requestAnimationFrame(() => playRef.current?.focus({ preventScroll: true }));
  };
  const stop = () => {
    speech.stop();
    requestAnimationFrame(() => readRef.current?.focus({ preventScroll: true }));
  };

  let wordCounter = -1;
  return (
    <Tooltip.Provider delayDuration={350}>
      <div ref={rootRef} className={`@container w-full max-w-[640px] ${className ?? ""}`}>
        <div
          className={
            variant === "card"
              ? "rounded-[20px] border border-border bg-surface px-4 pt-4 pb-3 text-[13px] tracking-[-0.01em] text-foreground @max-[440px]:border-transparent @max-[440px]:bg-transparent @max-[440px]:px-2"
              : "text-[13px] tracking-[-0.01em] text-foreground"
          }
        >
          {resolvedAuthor ? (
            <div className="flex h-5 items-center gap-2">
              {resolvedAuthor.mark ? (
                <span className="grid h-4 w-4 shrink-0 place-items-center">{resolvedAuthor.mark}</span>
              ) : null}
              <span className="font-medium leading-[18.85px]"><bdi>{resolvedAuthor.name}</bdi></span>
            </div>
          ) : null}
          <div
            ref={textRef}
            id={replyId}
            className={`relative space-y-3 text-[13px] leading-[21px] ${resolvedAuthor ? "mt-2" : ""}`}
          >
            {highlight.show ? (
              <motion.span
                aria-hidden
                initial={false}
                animate={{ x: highlight.x, y: highlight.y, width: highlight.w }}
                transition={{
                  duration: reduced || highlight.cut ? 0 : 0.15 / speech.speed,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="absolute top-0 start-0 h-[18px] rounded-[7px] bg-accent/18 dark:bg-[oklch(from_var(--accent)_calc(max(l,min(l+0.08,0.63)))_c_h/0.28)]"
              />
            ) : null}
            {paragraphs.map((words, pi) => (
              <p key={pi} dir="auto" className="relative">
                {words.map((word) => {
                  wordCounter += 1;
                  const index = wordCounter;
                  const dimmed = open && status !== "finished" && index > wordIndex;
                  return (
                    <span key={index}>
                      <span
                        ref={(el) => { wordRefs.current[index] = el; }}
                        onClick={() => speech.clickWord(index)}
                        className={`relative rounded-[7px] transition-colors duration-200 ${
                          dimmed ? "text-secondary" : "text-foreground"
                        } ${open ? "cursor-pointer" : ""}`}
                      >
                        <bdi>{word}</bdi>
                      </span>{" "}
                    </span>
                  );
                })}
              </p>
            ))}
          </div>
          <div className="relative -mx-2 mt-3 h-8 @max-[440px]:h-11">
            <AnimatePresence initial={false}>
              {!open ? (
                <motion.div
                  key="actions"
                  initial={{ opacity: 0, y: reduced ? 0 : 2 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, transition: { duration: 0.1 } }}
                  transition={{ duration: 0.16 }}
                  className="absolute inset-0 flex items-center"
                >
                  <DefaultActions
                    text={resolvedText}
                    labels={labels}
                    onReadAloud={readAloud}
                    onAnnounce={speech.setAnnouncement}
                    readRef={readRef}
                    extra={actions}
                    replyId={replyId}
                  />
                </motion.div>
              ) : (
                <motion.div
                  key="player"
                  role="group"
                  aria-label="Read aloud player"
                  initial={{ opacity: 0, y: reduced ? 0 : 2 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, transition: { duration: 0.1 } }}
                  transition={{ duration: 0.16 }}
                  className="absolute inset-0 flex items-center gap-0.5 ps-2 @max-[440px]:ps-0"
                >
                  <PlayButton status={status} labels={labels} onToggle={speech.togglePlay} buttonRef={playRef} />
                  <div className="ms-2.5 me-1.5 flex min-w-0 flex-1 @max-[440px]:ms-1 @max-[440px]:me-1">
                    <MiddleSlot status={status} preparingLabel={speech.preparingLabel} error={speech.error} labels={labels}>
                      <Scrub
                        position={speech.position}
                        duration={speech.duration}
                        labels={labels}
                        progressRef={speech.progressRef}
                        onSeek={speech.seekTo}
                        onToggle={speech.togglePlay}
                      />
                    </MiddleSlot>
                  </div>
                  <SpeedButton speed={speech.speed} labels={labels} onCycle={speech.cycleSpeed} />
                  <VoiceMenu
                    voices={resolvedVoices}
                    voice={speech.voice}
                    simulated={speech.simulated}
                    labels={labels}
                    onPick={speech.pickVoice}
                  />
                  <StopButton labels={labels} onStop={stop} />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          <span role="status" aria-live="polite" className="sr-only">
            {speech.announcement}
          </span>
        </div>
      </div>
    </Tooltip.Provider>
  );
}
