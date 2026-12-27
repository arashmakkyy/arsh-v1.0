import { MultiSelect } from "../../components/arsh/components/multi-select";

export function MultiSelectDemo() {
  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-md">
        <MultiSelect
          label="Labels"
          defaultValue={["bug", "design"]}
          description="Choose all that apply."
          options={[
            { value: "bug", label: "Bug" },
            { value: "design", label: "Design" },
            { value: "docs", label: "Documentation" },
            { value: "enhancement", label: "Enhancement" },
            { value: "question", label: "Question" },
          ]}
        />
      </div>
    </div>
  );
}
