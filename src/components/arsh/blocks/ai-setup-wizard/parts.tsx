import { Check, CircleDashed, LoaderCircle } from "lucide-react";
import { motion } from "motion/react";
import type { ReactNode } from "react";
import { cn } from "./cn";
import { fill, type AiSetupWizardLabels } from "./types";

export const ACCENT_BG =
  "bg-accent dark:bg-[oklch(from_var(--accent)_max(l,min(calc(l+0.08),0.63))_c_h)]";
export const ACCENT_TEXT =
  "text-accent dark:text-[oklch(from_var(--accent)_max(l,min(calc(l+0.08),0.63))_c_h)]";
export const ACCENT_BORDER =
  "border-accent dark:border-[oklch(from_var(--accent)_max(l,min(calc(l+0.08),0.63))_c_h)]";
export const SECTION_LABEL = "text-[13px] leading-5 text-secondary";

export function StatusPill({ live, labels }: { live: boolean; labels: AiSetupWizardLabels }) {
  return (
    <span
      className={cn(
        "inline-flex h-6 shrink-0 items-center gap-1.5 rounded-full border ps-2 pe-2.5 text-xs leading-4 font-medium",
        live
          ? "border-[color-mix(in_oklab,var(--success)_30%,transparent)] bg-[color-mix(in_oklab,var(--success)_10%,transparent)] text-success"
          : "border-border bg-surface-muted text-secondary",
      )}
    >
      {live ? <Check className="size-3.5" aria-hidden /> : <CircleDashed className="size-3.5" aria-hidden />}
      {live ? labels.live : labels.draft}
    </span>
  );
}

export function Stepper({
  step,
  maxStep,
  labels,
  onSelect,
}: {
  step: number;
  maxStep: number;
  labels: AiSetupWizardLabels;
  onSelect: (step: number) => void;
}) {
  return (
    <ol className="flex gap-2 px-5 pt-4 @max-[480px]:px-4">
      {labels.steps.map((label, i) => {
        const state = step === 3 || i < step ? "done" : i === step ? "current" : "todo";
        return (
          <li key={label} className="min-w-0 flex-1">
            <button
              type="button"
              disabled={i > maxStep && step !== 3}
              aria-current={state === "current" ? "step" : undefined}
              onClick={() => onSelect(i)}
              className="block w-full cursor-pointer rounded-md text-start outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-default"
            >
              <span className="block h-0.5 overflow-hidden rounded-full bg-border">
                <motion.span
                  className={cn("block h-full w-full origin-left rtl:origin-right", ACCENT_BG)}
                  initial={false}
                  animate={{ scaleX: state === "todo" ? 0 : 1 }}
                  transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                />
              </span>
              <span
                className={cn(
                  "mt-2 block truncate text-[13px] leading-5",
                  state === "current" ? ACCENT_TEXT : state === "done" ? "text-secondary" : "text-muted",
                )}
              >
                <span className="@max-[480px]:hidden">{label}</span>
                <span className="hidden @max-[480px]:inline">{labels.stepsShort[i]}</span>
                <span className="sr-only">{state === "current" ? ", current" : state === "done" ? ", done" : ""}</span>
              </span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}

export function PrimaryButton({
  children,
  disabled,
  busy,
  secondary,
  onClick,
}: {
  children: ReactNode;
  disabled?: boolean;
  busy?: boolean;
  secondary?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "flex h-[38px] shrink-0 cursor-pointer items-center justify-center gap-2 rounded-[14px] border px-4 text-[13px] leading-[18.85px] font-medium transition-opacity outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-default",
        secondary
          ? "border-border-strong bg-surface-muted text-foreground hover:opacity-90"
          : cn("border-transparent text-white hover:opacity-90 disabled:opacity-50", ACCENT_BG),
      )}
    >
      {busy ? <LoaderCircle className="size-4 animate-spin" aria-hidden /> : null}
      {children}
    </button>
  );
}

export function Footer({
  meta,
  metaDanger,
  showBack,
  primaryLabel,
  primaryDisabled,
  primaryBusy,
  primarySecondary,
  labels,
  onBack,
  onPrimary,
}: {
  meta: string;
  metaDanger?: boolean;
  showBack: boolean;
  primaryLabel: string;
  primaryDisabled?: boolean;
  primaryBusy?: boolean;
  primarySecondary?: boolean;
  labels: AiSetupWizardLabels;
  onBack: () => void;
  onPrimary: () => void;
}) {
  return (
    <footer className="flex items-center gap-3 border-t border-border-subtle px-5 py-4 @max-[480px]:border-t-transparent @max-[480px]:px-4">
      <span
        className={cn(
          "min-w-0 flex-1 truncate text-[13px] leading-5 @max-[400px]:hidden",
          metaDanger ? "text-danger" : "text-muted",
        )}
      >
        <bdi dir="ltr">{meta}</bdi>
      </span>
      <span className="ms-auto flex shrink-0 items-center gap-2">
        <button
          type="button"
          onClick={onBack}
          aria-hidden={!showBack}
          tabIndex={showBack ? 0 : -1}
          className={cn(
            "h-[38px] cursor-pointer rounded-[14px] px-4 text-[13px] leading-[18.85px] font-medium text-secondary transition-colors outline-none hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
            !showBack && "invisible",
          )}
        >
          {labels.back}
        </button>
        <PrimaryButton
          disabled={primaryDisabled}
          busy={primaryBusy}
          secondary={primarySecondary}
          onClick={onPrimary}
        >
          {primaryLabel}
        </PrimaryButton>
      </span>
    </footer>
  );
}

export function headerTitle(labels: AiSetupWizardLabels, featureName: string): string {
  return fill(labels.setUp, { feature: featureName });
}
