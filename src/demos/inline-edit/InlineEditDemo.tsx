import { useState } from "react";
import { InlineEdit } from "../../components/arsh/components/inline-edit";

export function InlineEditDemo() {
  const [value, setValue] = useState("Arsh UI");

  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-md">
        <div className="rounded-surface border border-border bg-surface p-6 shadow-resting">
          <InlineEdit
            label="Project name"
            value={value}
            variant="title"
            onSave={async (next) => {
              await new Promise((resolve) => window.setTimeout(resolve, 400));
              setValue(next);
            }}
            validate={(next) => (next.trim().length < 2 ? "Use at least two characters." : null)}
          />
        </div>
      </div>
    </div>
  );
}
