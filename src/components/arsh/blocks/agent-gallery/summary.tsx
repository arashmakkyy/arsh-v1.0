import { Check } from "lucide-react";
import { GhostButton, Mark, Meta, PrimaryButton, appsSentence } from "./parts";
import type { CardProps } from "./card";

export function Summary(props: CardProps) {
  const { agent, labels, isInstalled } = props;
  return (
    <>
      <div className="flex h-4 items-center justify-between gap-3">
        <span className="flex items-center gap-2">
          {agent.apps.map((app) => (
            <Mark key={app.name}>{app.mark}</Mark>
          ))}
          <span className="sr-only">{appsSentence(agent, labels)}</span>
        </span>
        <span className="flex items-center gap-1.5 text-xs leading-4 text-muted">
          <Mark>{agent.model.mark}</Mark>
          <span className="sr-only">{labels.runsOn}</span>
          <bdi dir="ltr">{agent.model.name}</bdi>
        </span>
      </div>
      <h3 dir="auto" className="mt-3 truncate text-[13px] leading-[14.3px] font-medium text-foreground">
        {agent.name}
      </h3>
      <p dir="auto" className="mt-1 line-clamp-2 h-9 text-[13px] leading-[18px] text-secondary">
        {agent.job}
      </p>
      <div className="mt-auto flex h-9 items-center justify-between gap-3 pt-1">
        <Meta agent={agent} labels={labels} />
        <span className="flex items-center gap-1">
          {isInstalled ? (
            <>
              <span className="flex items-center gap-1.5 px-1 text-[13px] font-medium text-[oklch(0.55_0.16_150)] dark:text-[oklch(0.72_0.16_150)]">
                <Check size={14} strokeWidth={2} />
                {labels.installed}
              </span>
              <PrimaryButton onClick={props.onOpen}>{labels.open}</PrimaryButton>
            </>
          ) : (
            <>
              {agent.preview?.length ? (
                <GhostButton onClick={props.onPreview}>{labels.preview}</GhostButton>
              ) : null}
              <PrimaryButton onClick={props.onInstallStart}>{labels.install}</PrimaryButton>
            </>
          )}
        </span>
      </div>
    </>
  );
}
