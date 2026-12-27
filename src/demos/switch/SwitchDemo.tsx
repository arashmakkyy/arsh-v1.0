import { Switch } from "../../components/arsh/components/switch";

export function SwitchDemo() {
  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-md">
        <div className="grid gap-4 rounded-surface border border-border bg-surface p-6 shadow-resting">
          <Switch label="Public workspace" defaultChecked />
          <Switch label="Require two-factor authentication" />
          <Switch label="Allow guest comments" defaultChecked disabled />
        </div>
      </div>
    </div>
  );
}
