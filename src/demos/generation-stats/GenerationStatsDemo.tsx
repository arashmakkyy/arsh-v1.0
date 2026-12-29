import { GenerationStats } from "../../components/arsh/components/generation-stats";

export function GenerationStatsDemo() {
  return (
    <div
      data-accent="blue"
      className="flex min-h-full w-full items-center justify-center bg-background p-4 font-sans text-foreground sm:p-8"
    >
      <div className="w-full max-w-[640px]">
        <GenerationStats note="Simulated usage and rates" />
      </div>
    </div>
  );
}
