import { ChoroplethExplorer } from "../../components/arsh/blocks/choropleth-explorer";

export function ChoroplethExplorerDemo() {
  return (
    <div
      data-accent="blue"
      className="min-h-full w-full bg-background px-4 pt-4 sm:px-16 sm:pt-[86px]"
    >
      <div className="mx-auto w-full max-w-[1100px]">
        <ChoroplethExplorer />
      </div>
    </div>
  );
}
