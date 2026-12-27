import { useState } from "react";
import { SlotText } from "../../components/arsh/components/slot-text";

export function SlotTextDemo() {
  const [value, setValue] = useState(12480);

  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-3xl">
        <div className="grid justify-items-center gap-4 rounded-surface border border-border bg-surface p-8 shadow-resting">
          <SlotText value={value} announce className="text-4xl font-semibold tabular-nums text-foreground" />
          <button type="button" onClick={() => setValue((current) => current + 137)} className="rounded-control border border-border bg-background px-3 py-1.5 text-sm font-medium text-foreground">
            Add 137
          </button>
        </div>
      </div>
    </div>
  );
}
