import { useState } from "react";
import { SegmentedControl } from "../../components/arsh/components/segmented-control";

export function SegmentedControlDemo() {
  const [value, setValue] = useState("week");

  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-md">
        <div className="flex flex-col items-center gap-4">
          <SegmentedControl
            label="Range"
            value={value}
            onValueChange={setValue}
            options={[
              { value: "day", label: "Day" },
              { value: "week", label: "Week" },
              { value: "month", label: "Month" },
            ]}
          />
          <p className="text-sm text-secondary">Showing: <span className="font-medium text-foreground">{value}</span></p>
        </div>
      </div>
    </div>
  );
}
