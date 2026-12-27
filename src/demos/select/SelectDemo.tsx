import { Select } from "../../components/arsh/components/select";

export function SelectDemo() {
  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-md">
        <Select
          label="Plan"
          defaultValue="team"
          placeholder="Choose a plan"
          description="You can upgrade or cancel at any time."
          options={[
            { value: "personal", label: "Personal" },
            { value: "team", label: "Team" },
            { value: "company", label: "Company" },
            { value: "enterprise", label: "Enterprise", disabled: true },
          ]}
        />
      </div>
    </div>
  );
}
