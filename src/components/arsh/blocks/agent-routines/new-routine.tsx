import { useMemo, useState } from "react";
import * as Popover from "@radix-ui/react-popover";
import { ChevronDown, Clock } from "lucide-react";
import { SlackLogo } from "./brand-icons";
import { SOURCE_NAMES, SourceMark } from "./marks";
import { scheduleWords } from "./schedule";
import { parseSentence, type Draft } from "./parse";
import { accentLift } from "./row";
import type { AgentRoutinesLabels, Routine, RoutineFrequency, RoutineSource } from "./types";

const ALL_SOURCES: RoutineSource[] = ["linear", "github", "sentry", "google-calendar", "notion"];
const DESTINATIONS = ["#eng", "#triage", "#incidents", "Direct message"];
const FREQUENCIES: RoutineFrequency[] = ["hourly", "daily", "weekdays", "weekly"];

function Chip({ label, value, dashed, children }: {
  label: string; value: React.ReactNode; dashed?: boolean; children: React.ReactNode;
}) {
  return (
    <Popover.Root>
      <Popover.Trigger asChild>
        <button
          type="button"
          aria-label={`${label}: ${typeof value === "string" ? value : ""}`}
          className={`inline-flex h-8 items-center gap-1.5 rounded-[10px] px-2.5 text-[13px] font-medium whitespace-nowrap text-foreground outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] ${
            dashed ? "border border-dashed border-border-strong bg-transparent" : "border border-border-subtle bg-surface"
          }`}
        >
          {value}
          <ChevronDown size={13} strokeWidth={1.5} aria-hidden="true" className="text-muted" />
        </button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          sideOffset={6}
          align="start"
          className="z-50 rounded-[14px] border border-border-subtle bg-surface p-2 shadow-floating"
        >
          {children}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

const pressedClass = (on: boolean) =>
  `flex w-full items-center gap-2 rounded-[9px] px-2.5 py-1.5 text-[13px] outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] ${
    on ? "bg-accent/10 font-medium text-accent" : "text-foreground hover:bg-surface-muted"
  }`;

interface NewRoutineProps {
  labels: AgentRoutinesLabels;
  onCancel: () => void;
  onAdd: (routine: Routine) => void;
}

export function NewRoutine({ labels, onCancel, onAdd }: NewRoutineProps) {
  const [text, setText] = useState("");
  const parsed = useMemo(() => parseSentence(text), [text]);
  const [override, setOverride] = useState<Partial<Draft>>({});
  const draft: Draft = {
    name: override.name ?? parsed.name,
    schedule: override.schedule !== undefined ? override.schedule : parsed.schedule,
    sources: override.sources ?? parsed.sources,
    destination: override.destination !== undefined ? override.destination : (parsed.destination ?? "#eng"),
  };
  const ready = Boolean(draft.schedule && draft.sources.length && draft.destination);
  const freqLabel: Record<RoutineFrequency, string> = {
    hourly: labels.hourly, daily: labels.daily, weekdays: labels.weekdays, weekly: labels.weekly,
  };

  const add = () => {
    if (!ready || !draft.schedule || !draft.destination) return;
    onAdd({
      id: `routine-${Date.now()}`,
      name: draft.name || labels.newRoutine,
      instruction: text,
      schedule: draft.schedule,
      sources: draft.sources,
      destination: draft.destination,
      model: "claude-sonnet-5-5",
      enabled: true,
      history: [],
      steps: ["Working", `Posting to ${draft.destination}`],
      accent: 1,
    });
  };

  return (
    <div className="rounded-2xl bg-surface-muted px-4 py-4 @max-[540px]:px-3">
      <label htmlFor="arsh-new-routine-sentence" className="text-[13px] leading-[14px] font-medium text-foreground">
        {labels.describeRoutine}
      </label>
      <input
        id="arsh-new-routine-sentence"
        type="text"
        value={text}
        autoFocus
        placeholder={labels.exampleSentence}
        onChange={e => { setText(e.target.value); setOverride({}); }}
        onKeyDown={e => {
          if (e.key === "Enter") { e.preventDefault(); add(); }
          if (e.key === "Escape") { e.preventDefault(); onCancel(); }
        }}
        className="mt-2.5 h-9 w-full rounded-[10px] border border-border bg-surface px-3 text-[13px] text-foreground outline-none placeholder:text-muted focus:border-accent focus:ring-2 focus:ring-[var(--focus-ring)]"
      />
      <p className="mt-4 text-[13px] leading-[14px] font-medium text-foreground">
        <bdi dir="ltr">{draft.name || labels.newRoutine}</bdi>
      </p>
      <div className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-2 text-[13px] text-muted">
        <span>{labels.runs}</span>
        <Chip
          label={labels.when}
          dashed={!draft.schedule}
          value={
            draft.schedule ? (
              <bdi dir="ltr">{scheduleWords(draft.schedule)}</bdi>
            ) : (
              <>
                <Clock size={13} strokeWidth={1.5} aria-hidden="true" className="text-muted" />
                {labels.when}
              </>
            )
          }
        >
          <div className="w-44">
            {FREQUENCIES.map(frequency => (
              <button
                key={frequency}
                type="button"
                aria-pressed={draft.schedule?.frequency === frequency}
                className={pressedClass(draft.schedule?.frequency === frequency)}
                onClick={() =>
                  setOverride(o => ({
                    ...o,
                    schedule: {
                      frequency,
                      time: draft.schedule?.time ?? "09:00",
                      day: draft.schedule?.day ?? 5,
                    },
                  }))
                }
              >
                <bdi dir="ltr">{freqLabel[frequency]}</bdi>
              </button>
            ))}
          </div>
        </Chip>
        <span>{labels.reads}</span>
        <Chip
          label={labels.chooseSources}
          dashed={!draft.sources.length}
          value={
            draft.sources.length ? (
              <>
                {draft.sources.map(s => <SourceMark key={s} source={s} />)}
                <bdi dir="ltr">{draft.sources.map(s => SOURCE_NAMES[s]).join(", ")}</bdi>
              </>
            ) : (
              labels.chooseSources
            )
          }
        >
          <div className="w-48">
            {ALL_SOURCES.map(source => {
              const on = draft.sources.includes(source);
              return (
                <button
                  key={source}
                  type="button"
                  aria-pressed={on}
                  className={pressedClass(on)}
                  onClick={() =>
                    setOverride(o => ({
                      ...o,
                      sources: on ? draft.sources.filter(s => s !== source) : [...draft.sources, source],
                    }))
                  }
                >
                  <SourceMark source={source} />
                  <bdi dir="ltr">{SOURCE_NAMES[source]}</bdi>
                </button>
              );
            })}
          </div>
        </Chip>
        <span>{labels.postsTo}</span>
        <Chip
          label={labels.postsTo}
          dashed={false}
          value={
            <>
              <SlackLogo size={14} />
              <bdi dir="ltr">{draft.destination ?? "#eng"}</bdi>
            </>
          }
        >
          <div className="w-44">
            {DESTINATIONS.map(destination => (
              <button
                key={destination}
                type="button"
                aria-pressed={draft.destination === destination}
                className={pressedClass(draft.destination === destination)}
                onClick={() => setOverride(o => ({ ...o, destination }))}
              >
                <SlackLogo size={14} />
                <bdi dir="ltr">{destination}</bdi>
              </button>
            ))}
          </div>
        </Chip>
      </div>
      <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3">
        <p className="flex flex-wrap items-center gap-x-3 text-xs leading-[17px] text-muted" aria-live="polite">
          <span>{text ? labels.parseNote : labels.parseHint}</span>
          {!text ? (
            <button
              type="button"
              className="font-medium text-foreground outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
              onClick={() => { setText(labels.exampleSentence); setOverride({}); }}
            >
              {labels.useExample}
            </button>
          ) : null}
        </p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="h-8 rounded-[13px] px-3 text-[13px] font-medium text-secondary outline-none hover:bg-surface focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
          >
            {labels.cancel}
          </button>
          <button
            type="button"
            disabled={!ready}
            onClick={add}
            className="h-8 rounded-[13px] px-3.5 text-[13px] font-medium text-[var(--control-thumb)] outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] disabled:opacity-45"
            style={{ backgroundColor: accentLift }}
          >
            {labels.addRoutine}
          </button>
        </div>
      </div>
    </div>
  );
}
