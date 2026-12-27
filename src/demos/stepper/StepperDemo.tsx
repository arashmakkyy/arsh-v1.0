import { useState } from "react";
import { Stepper } from "../../components/arsh/components/stepper";

export function StepperDemo() {
  const [current, setCurrent] = useState(1);

  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-3xl">
        <div className="rounded-surface border border-border bg-surface p-6 shadow-resting">
          <Stepper
            label="Checkout"
            current={current}
            onStepSelect={setCurrent}
            steps={[
              { id: "account", label: "Account", description: "Your details" },
              { id: "billing", label: "Billing", description: "Payment method" },
              { id: "review", label: "Review", description: "Confirm order" },
              { id: "done", label: "Done", description: "Receipt sent" },
            ]}
          />
        </div>
      </div>
    </div>
  );
}
