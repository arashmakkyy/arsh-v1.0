import { ScrubInput } from "../../components/arsh/components/scrub-input";

export function ScrubInputDemo() {
  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-sm">
        <div className="rounded-surface border border-border bg-surface p-6 shadow-resting">
          <ScrubInput label="Opacity" defaultValue={64} min={0} max={100} unit="%" />
        </div>
      </div>
    </div>
  );
}
