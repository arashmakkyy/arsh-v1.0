"use client";

import { useEffect, useRef, useState } from "react";
import { formatDuration } from "./format";
import type { AgentTimelineLabels } from "./labels";

export interface TimelineAnnouncementOptions {
  labels: AgentTimelineLabels;
  playing: boolean;
  finished: boolean;
  live: boolean;
  time: number;
  summaryText: string;
  speedText: string;
  resetKey: string;
}

export function useTimelineAnnouncement({
  labels,
  playing,
  finished,
  live,
  time,
  summaryText,
  speedText,
  resetKey,
}: TimelineAnnouncementOptions): string {
  const [announcement, setAnnouncement] = useState("");
  const liveEndedPendingRef = useRef(false);
  const prevLiveRef = useRef(live);
  const prevResetRef = useRef(resetKey);

  useEffect(() => {
    if (prevLiveRef.current && !live) liveEndedPendingRef.current = true;
    if (live) liveEndedPendingRef.current = false;
    prevLiveRef.current = live;
  }, [live]);

  const prevStateRef = useRef({ playing, finished });
  useEffect(() => {
    const previous = prevStateRef.current;
    prevStateRef.current = { playing, finished };
    const liveEnded = liveEndedPendingRef.current && finished && !previous.finished;
    const newRun = prevResetRef.current !== resetKey;
    prevResetRef.current = resetKey;
    if (newRun && !liveEnded) {
      liveEndedPendingRef.current = false;
      setAnnouncement("");
      return;
    }
    let message = "";
    if (liveEnded) {
      message = labels.announcement.liveEnded(summaryText);
      liveEndedPendingRef.current = false;
    } else if (finished && !previous.finished) {
      message = labels.announcement.finished(summaryText);
    } else if (playing && !previous.playing) {
      message = labels.announcement.playing(speedText);
    } else if (!playing && previous.playing && !finished) {
      message = labels.announcement.paused(formatDuration(time));
    }
    if (message) setAnnouncement(message);
  }, [playing, finished, labels, summaryText, speedText, time, resetKey]);

  return announcement;
}
