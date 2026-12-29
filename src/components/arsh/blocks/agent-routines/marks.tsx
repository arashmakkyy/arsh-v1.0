import { ArrowRight } from "lucide-react";
import {
  ClaudeLogo,
  GeminiLogo,
  GitHubLogo,
  GoogleCalendarLogo,
  LinearLogo,
  NotionLogo,
  OpenAILogo,
  SentryLogo,
  SlackLogo,
} from "./brand-icons";
import type { Routine, RoutineModel, RoutineSource } from "./types";

export const SOURCE_NAMES: Record<RoutineSource, string> = {
  linear: "Linear",
  github: "GitHub",
  sentry: "Sentry",
  "google-calendar": "Google Calendar",
  notion: "Notion",
};

export const MODEL_NAMES: Record<RoutineModel, string> = {
  "claude-opus-5-5": "Claude Opus 5.5",
  "claude-sonnet-5-5": "Claude Sonnet 5.5",
  "claude-haiku-5-5": "Claude Haiku 5.5",
  "gpt-6-luna": "GPT-6 Luna",
  "gemini-3-8-flash": "Gemini 3.8 Flash",
};

export function SourceMark({ source, size = 14 }: { source: RoutineSource; size?: number }) {
  switch (source) {
    case "linear":
      return <LinearLogo size={size} />;
    case "github":
      return (
        <span className="inline-flex text-foreground">
          <GitHubLogo size={size} />
        </span>
      );
    case "sentry":
      return (
        <span className="inline-flex text-foreground dark:[&_path]:fill-current">
          <SentryLogo size={size} />
        </span>
      );
    case "google-calendar":
      return <GoogleCalendarLogo size={size} />;
    case "notion":
      return (
        <span className="inline-flex text-foreground">
          <NotionLogo size={size} />
        </span>
      );
  }
}

export function ModelMark({ model, size = 14 }: { model: RoutineModel; size?: number }) {
  switch (model) {
    case "claude-opus-5-5":
    case "claude-sonnet-5-5":
    case "claude-haiku-5-5":
      return <ClaudeLogo size={size} />;
    case "gpt-6-luna":
      return (
        <span className="inline-flex text-foreground">
          <OpenAILogo size={size} />
        </span>
      );
    case "gemini-3-8-flash":
      return <GeminiLogo size={size} />;
  }
}

/** Fixed, never-wrapping slot: source marks, arrow, Slack destination, model mark. */
export function MarksRow({ routine }: { routine: Routine }) {
  const shown = routine.sources.slice(0, routine.sources.length > 3 ? 2 : 3);
  const extra = routine.sources.length - shown.length;
  const destination = routine.destination === "Direct message" ? "DM" : routine.destination;
  return (
    <span aria-hidden="true" className="flex h-[17px] items-center gap-1.5 whitespace-nowrap">
      {shown.map(source => (
        <SourceMark key={source} source={source} />
      ))}
      {extra > 0 ? <span className="text-xs text-muted">+{extra}</span> : null}
      <ArrowRight size={12} strokeWidth={1.5} className="mx-0.5 shrink-0 text-muted rtl:-scale-x-100" />
      <SlackLogo size={14} />
      <bdi dir="ltr" className="text-xs leading-[17px] text-muted">
        {destination}
      </bdi>
      <span className="mx-1 h-3 w-px bg-border" />
      <ModelMark model={routine.model} />
    </span>
  );
}

export function marksSentence(routine: Routine): string {
  const sources = routine.sources.map(s => SOURCE_NAMES[s]).join(", ");
  const destination =
    routine.destination === "Direct message"
      ? "posts to Slack direct message"
      : `posts to Slack ${routine.destination}`;
  return `Reads ${sources}, ${destination}, runs on ${MODEL_NAMES[routine.model]}.`;
}
