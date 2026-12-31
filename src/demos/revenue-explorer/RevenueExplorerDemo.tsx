import { RevenueExplorer } from "../../components/arsh/blocks/revenue-explorer";

export function RevenueExplorerDemo() {
  return (
    <div data-accent="blue" className="min-h-full w-full bg-background">
      <div className="mx-auto w-full max-w-[682px] px-4 py-6">
        <div className="rounded-[24px] border border-border bg-surface shadow-[0_1px_2px_color-mix(in_oklab,var(--foreground)_4%,transparent)]">
          <RevenueExplorer />
        </div>
      </div>
    </div>
  );
}
