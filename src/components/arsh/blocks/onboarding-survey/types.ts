import type { ReactNode } from "react";

export interface OnboardingSurveyOption {
  value: string;
  label: string;
  description?: string;
  icon?: ReactNode;
}

export interface OnboardingSurveyQuestion {
  id: string;
  title: string;
  description?: string;
  /** Name of the summary row on the final step. Defaults to the title. */
  label?: string;
  options: OnboardingSurveyOption[];
}

export interface OnboardingSurveyProps {
  questions?: OnboardingSurveyQuestion[];
  defaultAnswers?: Record<string, string>;
  setupSteps?: string[] | ((answers: Record<string, string>) => string[]);
  personalize?: (answers: Record<string, string>, signal: AbortSignal) => Promise<void>;
  onAnswer?: (questionId: string, value: string | undefined, answers: Record<string, string>) => void;
  onComplete?: (answers: Record<string, string>) => void | Promise<void>;
  autoPlay?: boolean;
  doneTitle?: string;
  doneDescription?: string;
  finishLabel?: string;
  "aria-label"?: string;
  className?: string;
}
