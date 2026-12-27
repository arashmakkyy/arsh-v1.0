import { TextMorph } from "../../components/arsh/components/text-morph";

export function TextMorphDemo() {
  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-3xl">
        <div className="flex justify-center rounded-surface border border-border bg-surface p-8 shadow-resting">
          <TextMorph as="h2" className="font-display text-2xl font-medium text-foreground">Calm, composable motion.</TextMorph>
        </div>
      </div>
    </div>
  );
}
