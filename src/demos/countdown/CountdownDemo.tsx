import { Countdown } from "../../components/arsh/components/countdown";

export function CountdownDemo() {
  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-3xl">
        <div className="flex justify-center rounded-surface border border-border bg-surface p-6 shadow-resting">
          <Countdown target={Date.now() + 1000 * 60 * 60 * 26 + 1000 * 60 * 14} label="Launch in" />
        </div>
      </div>
    </div>
  );
}
