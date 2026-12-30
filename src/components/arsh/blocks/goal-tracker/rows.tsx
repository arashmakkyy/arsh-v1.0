import type { ReactNode } from "react";
import { ChevronRight } from "lucide-react";
import { cn } from "./cn";
import { CONFIDENCE_LABEL, formatGoalValue, keyResultProgress, objectiveConfidence, objectiveProgress } from "./lib";
import { AnimatedPercent, ConfidenceBadge, Meter, OwnerAvatar } from "./parts";
import type { GoalKeyResult, GoalObjective } from "./types";

function PercentCell({ progress, delta }: { progress: number; delta?: number }) {
  return (
    <span className="relative flex justify-self-end">
      {delta ? (
        <span
          className={cn(
            "absolute end-full me-2 font-medium whitespace-nowrap",
            delta > 0 ? "text-tone-green" : "text-tone-rose",
          )}
        >
          <bdi dir="ltr">{delta > 0 ? `+${delta}` : delta}</bdi>
        </span>
      ) : null}
      <AnimatedPercent progress={progress} className="w-8 text-end" />
    </span>
  );
}

const linesClass =
  "grid min-w-0 flex-1 grid-cols-[minmax(0,1fr)_112px] items-center gap-x-4 gap-y-1 @max-[480px]:grid-cols-[minmax(0,1fr)_44px] @max-[480px]:gap-x-2";
const metaClass = "flex min-w-0 items-center gap-1.5 text-xs leading-5 text-muted";

export function ObjectiveRow({
  objective,
  expanded,
  onToggle,
  controlsId,
  children,
}: {
  objective: GoalObjective;
  expanded: boolean;
  onToggle: () => void;
  controlsId: string;
  children: ReactNode;
}) {
  const progress = objectiveProgress(objective);
  const confidence = objectiveConfidence(objective);
  return (
    <li>
      <button
        type="button"
        aria-expanded={expanded}
        aria-controls={controlsId}
        onClick={onToggle}
        className="flex w-full gap-2 rounded-[14px] p-3 text-start transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent @max-[480px]:p-2.5"
      >
        <ChevronRight
          size={16}
          strokeWidth={1.5}
          aria-hidden="true"
          className={cn(
            "mt-0.5 shrink-0 text-muted transition-transform duration-200",
            expanded && "rotate-90",
          )}
        />
        <span className={linesClass}>
          <span className="min-w-0 truncate font-medium">
            <bdi dir="auto">{objective.title}</bdi>
          </span>
          <PercentCell progress={progress} />
          <span className={metaClass}>
            <span className="flex shrink-0 items-center gap-1.5">
              <OwnerAvatar name={objective.owner.name} avatar={objective.owner.avatar} />
              <span className="@max-[380px]:hidden">
                <bdi dir="auto">{objective.owner.name}</bdi>
              </span>
            </span>
            <span aria-hidden="true" className="@max-[380px]:hidden">·</span>
            <ConfidenceBadge confidence={confidence} />
          </span>
          <Meter progress={progress} confidence={confidence} delay={0.12} className="justify-self-end @max-[480px]:w-11" />
        </span>
      </button>
      {children}
    </li>
  );
}

export function KeyResultRow({
  kr,
  readOnly,
  disabled,
  delta,
  onOpen,
  buttonRef,
}: {
  kr: GoalKeyResult;
  readOnly: boolean;
  disabled?: boolean;
  delta?: number;
  onOpen: () => void;
  buttonRef: (el: HTMLButtonElement | null) => void;
}) {
  const progress = keyResultProgress(kr);
  const label = `Check in on ${kr.title}. ${formatGoalValue(kr)} of ${formatGoalValue(kr, kr.target)}, ${Math.round(progress * 100)}%, ${CONFIDENCE_LABEL[kr.confidence]}.`;
  return (
    <li className="grid">
      <button
        ref={buttonRef}
        type="button"
        aria-label={label}
        disabled={disabled}
        aria-disabled={readOnly || undefined}
        onClick={() => {
          if (!readOnly) onOpen();
        }}
        className={cn(
          "flex h-full w-full items-center rounded-[14px] py-2 pe-3 ps-9 text-start transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent @max-[480px]:pe-2.5 @max-[480px]:ps-3",
          !readOnly && "hover:bg-surface-muted",
        )}
      >
        <span className={cn(linesClass, "@max-[480px]:grid-cols-[minmax(0,1fr)_32px]")}>
          <span className="min-w-0 truncate">
            <bdi dir="auto">{kr.title}</bdi>
          </span>
          <PercentCell progress={progress} delta={delta} />
          <span className={metaClass}>
            <ConfidenceBadge confidence={kr.confidence} />
            <span aria-hidden="true" className="@max-[480px]:hidden">·</span>
            <span className="flex items-center gap-1.5 whitespace-nowrap text-secondary">
              <bdi dir="ltr">
                {formatGoalValue(kr)} / {formatGoalValue(kr, kr.target)}
              </bdi>
              {kr.source ? (
                <span className="flex h-[13px] w-[13px] shrink-0 items-center justify-center text-muted [&_svg]:opacity-70 [&_svg]:grayscale">
                  {kr.source.icon}
                  <span className="sr-only">Synced from {kr.source.name}</span>
                </span>
              ) : null}
            </span>
          </span>
          <Meter
            progress={progress}
            confidence={kr.confidence}
            className="justify-self-end @max-[480px]:col-span-full @max-[480px]:mt-1 @max-[480px]:h-1 @max-[480px]:w-full"
          />
        </span>
      </button>
    </li>
  );
}
