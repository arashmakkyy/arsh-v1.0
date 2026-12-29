import { AiSetupWizard } from "../../components/arsh/blocks/ai-setup-wizard";

export function AiSetupWizardDemo() {
  return (
    <div
      data-accent="blue"
      className="flex h-full w-full items-center justify-center bg-background p-4 sm:p-8"
    >
      <AiSetupWizard />
    </div>
  );
}
