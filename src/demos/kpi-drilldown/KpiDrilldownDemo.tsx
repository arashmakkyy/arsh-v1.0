import { KpiDrilldown } from "../../components/arsh/blocks/kpi-drilldown";

export function KpiDrilldownDemo() {
  return (
    <div className="h-full w-full overflow-auto bg-background">
      <div className="mx-auto w-full max-w-[682px] px-4 py-6">
        <KpiDrilldown end="2026-09-24" />
      </div>
    </div>
  );
}
