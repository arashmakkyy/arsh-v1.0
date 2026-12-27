import { ComparisonTable } from "../../components/arsh/blocks/comparison-table";
import { comparisonColumns, comparisonSections } from "./sample-data";

export function ComparisonTableDemo() {
  return (
    <div className="h-full w-full overflow-auto bg-background p-6">
      <ComparisonTable
        title="How Relay compares"
        description="Everything a growing team needs, without the enterprise price or the spreadsheet sprawl."
        columns={comparisonColumns}
        sections={comparisonSections}
        maxHeight="min(760px, 82vh)"
        cta={{ label: "Start free trial", doneLabel: "Trial started" }}
      />
    </div>
  );
}
