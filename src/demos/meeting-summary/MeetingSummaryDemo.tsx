import { useState } from "react";
import {
  MeetingSummary,
  meetingSummarySample,
  type MeetingSummaryData,
} from "../../components/arsh/components/meeting-summary";

type Mode = "live" | "error" | "empty";

const errorMeeting: MeetingSummaryData = {
  ...meetingSummarySample,
  title: "Annual billing launch review",
};
const emptyMeeting: MeetingSummaryData = {
  ...meetingSummarySample,
  title: "Weekly design critique",
  platform: "zoom",
  startsAt: "2026-10-26T15:30",
  durationMinutes: 28,
  summary: [],
  decisions: [],
  actionItems: [],
};

export function MeetingSummaryDemo() {
  const [mode, setMode] = useState<Mode>("live");
  const options: { label: string; value: Mode }[] = [
    { label: "Live", value: "live" },
    { label: "Error", value: "error" },
    { label: "No transcript", value: "empty" },
  ];
  return (
    <div className="flex min-h-full w-full flex-col items-center justify-center gap-6 p-6">
      <div
        role="group"
        aria-label="Demo state"
        className="flex rounded-[14px] border border-border-subtle bg-surface-muted p-[3px]"
      >
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            aria-pressed={mode === option.value}
            onClick={() => setMode(option.value)}
            className={`h-[30px] cursor-pointer rounded-[11px] px-3 text-[13px] font-medium outline-none transition-colors focus-visible:outline-2 focus-visible:outline-accent ${
              mode === option.value
                ? "bg-surface text-accent shadow-resting"
                : "text-muted hover:text-foreground"
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>
      <div className="w-[640px] max-w-full">
        {mode === "live" && <MeetingSummary key="live" />}
        {mode === "error" && (
          <MeetingSummary
            key="error"
            meeting={errorMeeting}
            status="error"
            error="Google Meet is still uploading the recording."
          />
        )}
        {mode === "empty" && (
          <MeetingSummary key="empty" meeting={emptyMeeting} status="ready" />
        )}
      </div>
      <p className="text-[13px] text-muted"><bdi dir="ltr">Demo only. No tasks are sent.</bdi></p>
    </div>
  );
}
