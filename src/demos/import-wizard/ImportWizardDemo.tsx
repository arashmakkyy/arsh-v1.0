import { ImportWizard } from "../../components/arsh/blocks/import-wizard";

export function ImportWizardDemo() {
  return (
    <div
      data-accent="blue"
      className="flex h-full w-full items-center justify-center overflow-auto bg-background px-4 py-6"
    >
      <ImportWizard />
    </div>
  );
}
