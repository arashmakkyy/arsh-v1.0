import { PivotBuilder } from "../../components/arsh/blocks/pivot-builder";

export function PivotBuilderDemo() {
  return (
    <div className="h-full w-full overflow-auto bg-background">
      <div className="mx-auto w-full max-w-[762px] px-4 py-6">
        <PivotBuilder description="Ridgeline Coffee · 2025 orders" />
      </div>
    </div>
  );
}
