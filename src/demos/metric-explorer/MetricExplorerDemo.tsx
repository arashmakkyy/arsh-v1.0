import { MetricExplorer } from "../../components/arsh/blocks/metric-explorer";

export function MetricExplorerDemo() {
  return (
    <div className="h-full w-full overflow-auto bg-background">
      <div className="mx-auto w-full max-w-[682px] px-4 py-6">
        <MetricExplorer />
      </div>
    </div>
  );
}
