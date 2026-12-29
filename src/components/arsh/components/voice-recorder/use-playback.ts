"use client";

import { useEffect, useState } from "react";
import type { VoiceMessage } from "./types";

/** Simulated playback heads for thread bubbles and the review preview. */
export function usePlayback(messages: VoiceMessage[], take: { duration: number } | null) {
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [playhead, setPlayhead] = useState<Record<string, number>>({});
  const [previewPlaying, setPreviewPlaying] = useState(false);
  const [previewHead, setPreviewHead] = useState(0);

  useEffect(() => {
    if (!playingId && !previewPlaying) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const delta = (now - last) / 1000;
      last = now;
      if (previewPlaying && take) {
        setPreviewHead((head) => {
          const next = head + delta;
          if (next >= take.duration) {
            setPreviewPlaying(false);
            return 0;
          }
          return next;
        });
      } else if (playingId) {
        const message = messages.find((m) => m.id === playingId);
        if (message) {
          setPlayhead((heads) => {
            const next = (heads[playingId] ?? 0) + delta;
            if (next >= message.duration) {
              setPlayingId(null);
              return { ...heads, [playingId]: 0 };
            }
            return { ...heads, [playingId]: next };
          });
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playingId, previewPlaying, messages, take]);

  return {
    playingId,
    setPlayingId,
    playhead,
    setPlayhead,
    previewPlaying,
    setPreviewPlaying,
    previewHead,
    setPreviewHead,
  };
}
