import { Checkbox } from "../../components/arsh/components/checkbox";

export function CheckboxDemo() {
  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-3xl">
        <div className="grid gap-4 rounded-surface border border-border bg-surface p-6 shadow-resting">
          <Checkbox label="Email notifications" description="Receive a weekly summary of workspace activity." defaultChecked />
          <Checkbox label="Product updates" description="Occasional notes about new components and blocks." />
          <Checkbox label="Security alerts" defaultChecked />
        </div>
      </div>
    </div>
  );
}
