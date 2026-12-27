import { TextReveal } from "../../components/arsh/components/text-reveal";

export function TextRevealDemo() {
  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-3xl">
        <div className="flex justify-center rounded-surface border border-border bg-surface p-8 shadow-resting">
          <TextReveal as="h2" text="Interfaces that feel considered." className="max-w-lg text-center font-display text-3xl font-medium text-foreground" />
        </div>
      </div>
    </div>
  );
}
