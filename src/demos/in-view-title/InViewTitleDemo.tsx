import { InViewTitle } from "../../components/arsh/components/in-view-title";

export function InViewTitleDemo() {
  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-3xl">
        <div className="flex justify-center rounded-surface border border-border bg-surface p-8 shadow-resting">
          <InViewTitle text="Built for every surface" variant="word" as="h2" />
        </div>
      </div>
    </div>
  );
}
