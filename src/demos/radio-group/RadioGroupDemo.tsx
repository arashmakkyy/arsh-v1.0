import { useState } from "react";
import { RadioGroup } from "../../components/arsh/components/radio-group";

export function RadioGroupDemo() {
  const [value, setValue] = useState("email");

  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-md">
        <div className="rounded-surface border border-border bg-surface p-6 shadow-resting">
          <RadioGroup
            label="Notification channel"
            value={value}
            onValueChange={setValue}
            options={[
              { value: "email", label: "Email", description: "A daily summary of activity." },
              { value: "push", label: "Push", description: "Real-time alerts on your devices." },
              { value: "none", label: "None", description: "Only critical security alerts." },
            ]}
          />
        </div>
      </div>
    </div>
  );
}
