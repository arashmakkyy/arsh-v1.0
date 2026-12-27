import { TextShimmer } from "../../components/arsh/components/text-shimmer";

export function TextShimmerDemo() {
  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-3xl">
        <div className="flex justify-center rounded-surface border border-border bg-surface p-8 shadow-resting">
          <TextShimmer as="p" className="text-base font-medium">Generating preview…</TextShimmer>
        </div>
      </div>
    </div>
  );
}
