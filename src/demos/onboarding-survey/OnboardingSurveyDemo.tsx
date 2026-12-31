import { OnboardingSurvey } from "../../components/arsh/blocks/onboarding-survey";

export function OnboardingSurveyDemo() {
  return (
    <div className="h-full w-full overflow-auto bg-background">
      <div className="mx-auto w-full max-w-[632px] px-4 py-6">
        <OnboardingSurvey />
        <a href="#" className="sr-only">
          Demo link
        </a>
      </div>
    </div>
  );
}
