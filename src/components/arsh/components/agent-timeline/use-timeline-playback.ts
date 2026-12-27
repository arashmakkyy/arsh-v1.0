"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { RefObject } from "react";
import { PlaybackClock } from "./playback-clock";

export interface TimelinePlaybackOptions {
  rootRef: RefObject<HTMLElement | null>;
  duration: number;
  live: boolean;
  startedAt?: number;
  autoPlay: boolean;
  reduced: boolean;
  inView: boolean;
  initialSpeed: number;
  speeds: number[];
  onComplete?: () => void;
  resetKey: string;
}

export interface TimelinePlaybackController {
  time: number;
  playing: boolean;
  finished: boolean;
  speed: number;
  speedOptions: number[];
  axisDuration: number;
  setSpeed: (value: number) => void;
  play: () => void;
  pause: () => void;
  toggle: () => void;
  restart: () => void;
  seek: (value: number) => void;
  beginScrub: () => void;
  endScrub: () => void;
}

export function useTimelinePlayback(options: TimelinePlaybackOptions): TimelinePlaybackController {
  const {
    rootRef,
    duration,
    live,
    startedAt,
    autoPlay,
    reduced,
    inView,
    initialSpeed,
    speeds,
    onComplete,
    resetKey,
  } = options;

  // A run that does not auto-play renders settled on the very first frame, so mounting
  // never looks like a play-to-finish transition to observers such as the live region.
  const settledAtMount = !live && (!autoPlay || reduced);
  const [time, setTime] = useState(settledAtMount ? duration : 0);
  const [playing, setPlaying] = useState(false);
  const [finished, setFinished] = useState(settledAtMount);
  const [speed, setSpeedState] = useState(initialSpeed);
  const [liveAxis, setLiveAxis] = useState(duration);

  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;
  const autoPlayRef = useRef(autoPlay);
  autoPlayRef.current = autoPlay;
  const reducedRef = useRef(reduced);
  reducedRef.current = reduced;

  const writeTime = useCallback(
    (value: number) => {
      const node = rootRef.current;
      if (node) node.style.setProperty("--now", value.toFixed(3));
    },
    [rootRef],
  );

  const clockRef = useRef<PlaybackClock | null>(null);
  if (clockRef.current === null) {
    clockRef.current = new PlaybackClock(
      {
        writeTime,
        onTime: setTime,
        onPlaying: setPlaying,
        onFinished: setFinished,
        onAxis: setLiveAxis,
        onComplete: () => onCompleteRef.current?.(),
      },
      { duration, live, startedAt, autoPlay, reduced },
      initialSpeed,
    );
  }
  const clock = clockRef.current;

  // Reset when the run data, duration or live mode changes, or on first mount.
  // autoPlay and reduced are read through refs so toggling reduced motion never restarts a run.
  useLayoutEffect(() => {
    clock.reset({
      duration,
      live,
      startedAt,
      autoPlay: autoPlayRef.current,
      reduced: reducedRef.current,
    });
  }, [clock, resetKey, duration, live, startedAt]);

  // Run the clock only while the timeline is in view.
  useEffect(() => {
    clock.setInView(inView);
  }, [clock, inView]);

  // Auto-start once the timeline scrolls into view (never under reduced motion).
  useEffect(() => {
    clock.maybeAutoStart(inView, autoPlay, reduced);
  }, [clock, inView, autoPlay, reduced, live, finished]);

  // Keep the clock speed in sync with the prop.
  useEffect(() => {
    clock.setSpeed(initialSpeed);
    setSpeedState(initialSpeed);
  }, [clock, initialSpeed]);

  useEffect(() => () => clock.destroy(), [clock]);

  const setSpeed = useCallback(
    (value: number) => {
      if (!Number.isFinite(value) || value <= 0) return;
      clock.setSpeed(value);
      setSpeedState(value);
    },
    [clock],
  );
  const play = useCallback(() => clock.play(), [clock]);
  const pause = useCallback(() => clock.pause(), [clock]);
  const toggle = useCallback(() => clock.toggle(), [clock]);
  const restart = useCallback(() => clock.restart(), [clock]);
  const seek = useCallback((value: number) => clock.seek(value), [clock]);
  const beginScrub = useCallback(() => clock.beginScrub(), [clock]);
  const endScrub = useCallback(() => clock.endScrub(), [clock]);

  const speedOptions = useMemo(() => {
    const valid = speeds.filter((value) => Number.isFinite(value) && value > 0);
    const unique = Array.from(new Set([...valid, speed]));
    return unique.sort((a, b) => a - b);
  }, [speeds, speed]);

  const axisDuration = live ? Math.max(liveAxis, duration) : duration;

  return {
    time,
    playing,
    finished,
    speed,
    speedOptions,
    axisDuration,
    setSpeed,
    play,
    pause,
    toggle,
    restart,
    seek,
    beginScrub,
    endScrub,
  };
}
