import type { ReactNode } from "react";

export interface FormStep {
  id: string;
  title: string;
  description?: string;
  content: ReactNode;
}

export interface MultiStepFormLabels {
  back: string;
  progress: string;
  stepCount: string;
  successTitle: string;
  successNote: string;
}

export const DEFAULT_LABELS: MultiStepFormLabels = {
  back: "Back",
  progress: "Progress",
  stepCount: "Step {current} of {total}",
  successTitle: "All set",
  successNote: "Your response has been saved.",
};

export interface MultiStepFormProps {
  steps: FormStep[];
  onComplete?: () => void;
  nextLabel?: string;
  completeLabel?: string;
  initialStep?: number;
  labels?: Partial<MultiStepFormLabels>;
  className?: string;
}
