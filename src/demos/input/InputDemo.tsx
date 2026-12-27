import { Input } from "../../components/arsh/components/input";

export function InputDemo() {
  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-md">
        <div className="grid gap-5 rounded-surface border border-border bg-surface p-6 shadow-resting">
          <Input label="Email address" type="email" placeholder="you@example.com" description="We only use this for account alerts." />
          <Input label="Workspace" defaultValue="Arsh Studio" />
          <Input label="Handle" defaultValue="arsh ui" error="Handles cannot contain spaces." />
        </div>
      </div>
    </div>
  );
}
