"use client";

import { useState } from "react";
import { RotateCcw } from "lucide-react";
import { VoiceRecorder } from "../../components/arsh/components/voice-recorder";

const ORB =
  "data:image/svg+xml," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><defs><radialGradient id="b" cx="38%" cy="32%" r="80%"><stop offset="0%" stop-color="#bfe3ff"/><stop offset="42%" stop-color="#5aa7e8"/><stop offset="78%" stop-color="#2b5fb8"/><stop offset="100%" stop-color="#1d3f86"/></radialGradient><radialGradient id="p" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#f6c6e8" stop-opacity=".9"/><stop offset="100%" stop-color="#f6c6e8" stop-opacity="0"/></radialGradient><radialGradient id="t" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#7fe8dc" stop-opacity=".85"/><stop offset="100%" stop-color="#7fe8dc" stop-opacity="0"/></radialGradient></defs><rect width="96" height="96" fill="url(#b)"/><ellipse cx="70" cy="26" rx="34" ry="24" fill="url(#p)"/><ellipse cx="24" cy="74" rx="36" ry="26" fill="url(#t)"/><ellipse cx="34" cy="26" rx="20" ry="12" fill="#ffffff" opacity=".55"/></svg>`,
  );

const peaks = (heights: number[]) => heights.map((h) => Math.round((h / 22) * 100) / 100);

const HISTORY = [
  {
    id: "m1",
    duration: 14,
    from: "Megan Brooks",
    avatar: ORB,
    meta: "9:38 AM",
    peaks: peaks([2.6, 3.5, 4.4, 6.8, 6.8, 12.1, 12.3, 14.7, 16.5, 9.5, 2.6, 2.6, 18.5, 17.8, 16.9, 18, 15.4, 11.4, 8.8, 7.9, 6.2, 4.6, 3.5, 2.6, 2.6, 2.6, 2.6, 2.6, 4.2, 7, 10.1, 12.8]),
  },
  {
    id: "m2",
    duration: 6,
    meta: "9:40 AM",
    peaks: peaks([2.6, 2.6, 2.6, 2.6, 2.6, 3.3, 5, 4.6, 2.6, 2.6, 2.6, 2.6, 2.6, 2.6, 2.6, 2.6, 2.6, 4.6, 3.1, 5.7, 3.7, 9]),
  },
  {
    id: "m3",
    duration: 9,
    from: "Megan Brooks",
    avatar: ORB,
    meta: "9:41 AM",
    peaks: peaks([2.6, 2.6, 5.3, 17.8, 12.5, 18.3, 15.4, 12.1, 11.7, 12.8, 11.2, 10.3, 7.3, 5.5, 5.7, 4.6, 2.6, 2.6, 2.6, 2.6, 2.6, 2.6, 3.5, 5.7, 5, 8.4]),
  },
];

export function VoiceRecorderDemo() {
  const [resetKey, setResetKey] = useState(0);
  return (
    <div data-accent="blue" className="@container grid min-h-dvh place-items-center px-6 py-6">
      <div className="flex w-full max-w-[416px] min-w-0 flex-col gap-3 rounded-[24px] border border-border bg-surface p-[14px] pb-3 text-foreground @max-[480px]:rounded-none @max-[480px]:border-0 @max-[480px]:bg-transparent @max-[480px]:p-0">
        <header className="flex items-center gap-2.5 border-b border-border pb-3">
          <img src={ORB} alt="" className="h-9 w-9 shrink-0 rounded-full object-cover" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[13px] leading-[18.85px] font-medium">
              <bdi>Megan Brooks</bdi>
            </p>
            <p className="truncate text-xs leading-[17.4px] text-secondary">
              <bdi>Porch renovation</bdi>
            </p>
          </div>
          <button
            type="button"
            aria-label="Reset thread"
            onClick={() => setResetKey((k) => k + 1)}
            className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-[13px] text-secondary transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <RotateCcw size={16} strokeDasharray="2.5 2.5" />
          </button>
        </header>
        <VoiceRecorder
          key={resetKey}
          defaultMessages={HISTORY}
          label="Voice messages with Megan Brooks"
        />
      </div>
    </div>
  );
}
