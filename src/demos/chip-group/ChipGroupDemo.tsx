import { useState } from "react";
import { ChipGroup } from "../../components/arsh/components/chip-group";

export function ChipGroupDemo() {
  const [value, setValue] = useState<string[]>(["design", "engineering"]);

  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-3xl">
        <ChipGroup
          label="Topics"
          multiple
          value={value}
          onValueChange={setValue}
          options={[
            { value: "design", label: "Design" },
            { value: "engineering", label: "Engineering" },
            { value: "product", label: "Product" },
            { value: "research", label: "Research" },
            { value: "marketing", label: "Marketing" },
            { value: "operations", label: "Operations" },
          ]}
        />
      </div>
    </div>
  );
}
