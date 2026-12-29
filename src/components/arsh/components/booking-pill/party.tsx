import { Minus, Plus } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";
import { BackButton, NextButton, focusRing } from "./shared";
import type { BookingPillLabels } from "./types";

function DigitRoll(props: { digit: number }) {
  const reduced = useReducedMotion();
  return (
    <span className="relative block h-[22px] w-[12px] overflow-hidden" aria-hidden>
      <motion.span
        className="absolute start-0 top-0 flex flex-col"
        animate={{ y: -props.digit * 22 }}
        transition={pickTransition(reduced, motionTokens.spring.responsive)}
      >
        {Array.from({ length: 10 }, (_, n) => (
          <span key={n} className="block h-[22px] text-center text-[18px] font-medium leading-[22px] tabular-nums">
            {n}
          </span>
        ))}
      </motion.span>
    </span>
  );
}

function StepButton(props: {
  label: string;
  disabled: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={props.label}
      disabled={props.disabled}
      onClick={props.onClick}
      className={`grid size-9 flex-none cursor-pointer place-items-center rounded-full text-muted transition-colors hover:bg-surface-muted hover:text-foreground disabled:cursor-default disabled:opacity-35 disabled:hover:bg-transparent ${focusRing}`}
    >
      {props.children}
    </button>
  );
}

export function PartyFace(props: {
  partySize: number;
  min: number;
  max: number;
  labels: BookingPillLabels;
  onChange: (size: number) => void;
  onBack: () => void;
  onNext: () => void;
}) {
  const { labels } = props;
  const digits = String(props.partySize).split("").map(Number);
  return (
    <div className="flex w-[300px] max-w-[calc(100cqw-24px)] items-center gap-1.5 p-2">
      <BackButton label={labels.back} onClick={props.onBack} />
      <div
        role="group"
        aria-label={labels.partySize}
        className="mx-auto flex w-[184px] items-center justify-between px-0.5"
      >
        <StepButton
          label={labels.fewerGuests}
          disabled={props.partySize <= props.min}
          onClick={() => props.onChange(props.partySize - 1)}
        >
          <Minus className="size-4" aria-hidden />
        </StepButton>
        <span className="flex items-baseline gap-1.5">
          <span className="sr-only">
            {props.partySize} {props.partySize === 1 ? labels.guest : labels.guests}
          </span>
          <span className="flex" aria-hidden>
            {digits.map((digit, i) => (
              <DigitRoll key={digits.length - i} digit={digit} />
            ))}
          </span>
          <span className="text-[13px] text-muted" aria-hidden>
            {labels.guest}
            {props.partySize === 1 ? null : "s"}
          </span>
        </span>
        <StepButton
          label={labels.moreGuests}
          disabled={props.partySize >= props.max}
          onClick={() => props.onChange(props.partySize + 1)}
        >
          <Plus className="size-4" aria-hidden />
        </StepButton>
      </div>
      <NextButton label={labels.nextChooseDate} onClick={props.onNext} />
    </div>
  );
}
