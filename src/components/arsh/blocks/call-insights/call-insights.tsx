import { cn } from "./cn";
import { Moments } from "./moments";
import { NextSteps } from "./next-steps";
import { RiskChip } from "./parts";
import { SAMPLE_CALL, SAMPLE_SPEAKERS } from "./sample-data";
import { Summary } from "./summary";
import { TalkTime } from "./talk-time";
import type { CallInsightsProps } from "./types";
import { useCall } from "./use-call";

export function CallInsights(props: CallInsightsProps) {
  const call = props.call ?? SAMPLE_CALL;
  const speakers = props.speakers ?? SAMPLE_SPEAKERS;
  const s = useCall(props);

  return (
    <div className={cn("@container w-full max-w-[680px]", props.className)}>
      <section
        ref={s.rootRef}
        aria-label={`${call.company} call insights`}
        onPointerDown={s.interact}
        onKeyDown={s.interact}
        className="overflow-hidden rounded-3xl border border-border bg-surface @max-[460px]:rounded-none @max-[460px]:border-0 text-[13px] leading-5 tracking-[-0.005em] text-foreground"
      >
        <span className="sr-only" role="status" aria-live="polite">
          {s.announce}
        </span>
        <header className="flex flex-wrap items-center gap-x-3 gap-y-2 px-6 py-4 @max-[460px]:px-4">
          <span className="grid size-6 shrink-0 place-items-center rounded-lg text-foreground">
            {call.logo}
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="truncate text-[15px] leading-[16.5px] font-medium" dir="auto">
              {call.title}
            </h2>
            <p className="mt-0.5 flex items-center gap-1.5 text-xs leading-[18px] text-muted">
              <span className="@max-[460px]:hidden">
                <bdi dir="ltr">{call.company}</bdi>
              </span>
              <span aria-hidden="true" className="@max-[460px]:hidden">·</span>
              {call.platformMark}
              {call.platform ? (
                <span className="@max-[460px]:hidden">
                  <bdi dir="ltr">{call.platform}</bdi>
                </span>
              ) : null}
              <span aria-hidden="true">·</span>
              <bdi dir="ltr">{call.date}</bdi>
              <span aria-hidden="true">·</span>
              <bdi dir="ltr">{Math.round(call.duration / 60)} min</bdi>
            </p>
          </div>
          <div className="flex items-center gap-3 @max-[460px]:w-full @max-[460px]:ps-9">
            <RiskChip risk={s.risk} />
            <span className="flex" aria-hidden="true">
              {speakers.map((sp, i) => (
                <span
                  key={sp.id}
                  className={cn(
                    "grid size-6 place-items-center rounded-full border border-border-subtle bg-surface-muted",
                    i > 0 && "-ms-1",
                  )}
                >
                  {sp.avatar}
                </span>
              ))}
            </span>
          </div>
        </header>

        <TalkTime speakers={speakers} company={call.company} reduced={s.reduced} />
        {s.moment ? (
          <Moments
            moments={s.moments}
            moment={s.moment}
            speakers={speakers}
            duration={call.duration}
            status={s.status}
            second={s.second}
            progressRef={s.progressRef}
            reduced={s.reduced}
            onSelect={(m) => s.select(m)}
            onTogglePlay={s.togglePlay}
            onSeek={s.seek}
          />
        ) : null}
        <Summary
          summary={s.summary}
          words={s.words}
          shown={s.summaryWords}
          phase={s.summaryPhase}
          model={props.summaryModel ?? "Claude Sonnet 5.5"}
          durationMin={Math.round(call.duration / 60)}
        />
        <NextSteps
          steps={s.steps}
          speakers={speakers}
          company={call.company}
          done={s.done}
          onToggle={s.toggleStep}
        />
      </section>
    </div>
  );
}
