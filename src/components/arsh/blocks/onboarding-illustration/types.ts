export interface OnboardingIllustrationLabels {
  card: string;
  skip: string;
  back: string;
  next: string;
  getStarted: string;
  steps: string;
  stepOf: (step: number, total: number) => string;
  goToStep: (step: number, title: string) => string;
}

export const DEFAULT_LABELS: OnboardingIllustrationLabels = {
  card: "Folio onboarding",
  skip: "Skip",
  back: "Back",
  next: "Next",
  getStarted: "Get started",
  steps: "Onboarding steps",
  stepOf: (step, total) => `Step ${step} of ${total}`,
  goToStep: (step, title) => `Step ${step}: ${title}`,
};

export interface OnboardingIllustrationProps {
  className?: string;
  labels?: Partial<OnboardingIllustrationLabels>;
  /** Called when the final Get started action is pressed. */
  onGetStarted?: () => void;
}
