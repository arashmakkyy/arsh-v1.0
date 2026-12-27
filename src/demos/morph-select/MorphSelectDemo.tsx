import { MorphSelect } from "../../components/arsh/components/morph-select";

export function MorphSelectDemo() {
  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-md">
        <MorphSelect
          label="Assignee"
          defaultValue="emma"
          items={[
            {
              label: "Design",
              options: [
                { value: "emma", label: "Emma Collins", meta: "2 open" },
                { value: "jasmine", label: "Jasmine Brooks", meta: "1 open" },
              ],
            },
            {
              label: "Engineering",
              options: [
                { value: "marcus", label: "Marcus Johnson", meta: "3 open" },
                { value: "olivia", label: "Olivia Bennett", meta: "0 open" },
              ],
            },
          ]}
        />
      </div>
    </div>
  );
}
