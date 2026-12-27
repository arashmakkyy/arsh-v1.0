import { useState } from "react";
import { BillingToggle } from "../../components/arsh/components/billing-toggle";

export function BillingToggleDemo() {
  const [value, setValue] = useState("monthly");

  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-3xl">
        <div className="flex flex-col items-center gap-4">
          <BillingToggle
            value={value}
            onValueChange={setValue}
            options={[
              { value: "monthly", label: "Monthly" },
              { value: "yearly", label: "Yearly", badge: "Save 20%", activeBadge: "You save $48" },
            ]}
          />
          <p className="text-sm text-secondary">Selected plan: <span className="font-medium text-foreground">{value}</span></p>
        </div>
      </div>
    </div>
  );
}
