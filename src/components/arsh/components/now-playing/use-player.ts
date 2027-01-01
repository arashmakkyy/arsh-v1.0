import { useEffect, useRef, useState } from "react";
import type { NowPlayingProps } from "./types";

export function usePlayer(props: NowPlayingProps) {
  const {
    tracks,
    index: indexProp,
    defaultIndex = 0,
    onIndexChange,
    playing: playingProp,
    defaultPlaying = false,
    onPlayingChange,
    currentTime,
    onSeek,
    defaultExpanded = false,
  } = props;
  const [expanded, setExpanded] = useState(defaultExpanded);
  const [innerIndex, setInnerIndex] = useState(defaultIndex);
  const [innerPlaying, setInnerPlaying] = useState(defaultPlaying);
  const [time, setTime] = useState(0);
  const [scrub, setScrub] = useState<number | null>(null);
  const [direction, setDirection] = useState(1);
  const [narrow, setNarrow] = useState(false);
  const expandRef = useRef<HTMLButtonElement>(null);
  const collapseRef = useRef<HTMLButtonElement>(null);
  const interacted = useRef(false);
  const timeRef = useRef(0);
  timeRef.current = scrub ?? time;

  const index = Math.min(
    Math.max(indexProp ?? innerIndex, 0),
    Math.max(tracks.length - 1, 0),
  );
  const playing = playingProp ?? innerPlaying;
  const track = tracks[index];
  const shownTime = scrub ?? time;

  useEffect(() => {
    const query = window.matchMedia("(max-width: 639px)");
    const update = () => setNarrow(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (currentTime !== undefined && scrub === null) setTime(currentTime);
    // Only correct the clock when the host reports a new position.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentTime]);

  const goTo = (next: number, dir: number) => {
    if (!tracks.length) return;
    const wrapped = ((next % tracks.length) + tracks.length) % tracks.length;
    setDirection(dir);
    setInnerIndex(wrapped);
    setTime(0);
    setScrub(null);
    onIndexChange?.(wrapped);
  };
  const goToRef = useRef(goTo);
  goToRef.current = goTo;

  useEffect(() => {
    if (!playing || !track) return;
    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const delta = (now - last) / 1000;
      last = now;
      if (scrub === null) {
        const next = timeRef.current + delta;
        if (next >= track.duration) goToRef.current(index + 1, 1);
        else setTime(next);
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing, index, track, scrub]);

  useEffect(() => {
    if (!interacted.current) return;
    if (expanded) collapseRef.current?.focus();
    else expandRef.current?.focus();
  }, [expanded]);

  return {
    expanded,
    narrow,
    index,
    playing,
    track,
    shownTime,
    direction,
    expandRef,
    collapseRef,
    setScrub,
    goTo,
    setPlaying: (next: boolean) => {
      setInnerPlaying(next);
      onPlayingChange?.(next);
    },
    toggleExpanded: (next: boolean) => {
      interacted.current = true;
      setExpanded(next);
    },
    previous: () => {
      if (shownTime > 3) {
        setTime(0);
        setScrub(null);
        onSeek?.(0);
      } else {
        goTo(index - 1, -1);
      }
    },
    seek: (seconds: number) => {
      setTime(seconds);
      onSeek?.(seconds);
    },
  };
}
