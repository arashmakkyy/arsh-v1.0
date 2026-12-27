import { WaveText } from "../../components/arsh/components/wave-text";

export function WaveTextDemo() {
  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-3xl">
        <div className="flex justify-center rounded-surface border border-border bg-surface p-8 shadow-resting">
          <WaveText as="h2" text="Calm motion, everywhere." variant="wave" className="font-display text-3xl font-medium text-foreground" />
        </div>
      </div>
    </div>
  );
}
