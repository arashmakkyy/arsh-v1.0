import { useState } from "react";
import SegmentedControl from "../../components/arsh/components/segmented-control";
import { StatsBand, type StatsBandLayout } from "../../components/arsh/blocks/stats-band";
import { stats } from "./sample-data";

const layoutOptions = [
  { value: "divided", label: "Divided" },
  { value: "plain", label: "Plain" },
];

export function StatsBandDemo() {
  const [layout, setLayout] = useState<StatsBandLayout>("divided");
  return (
    <div className="flex h-full w-full flex-col gap-4 overflow-auto bg-background p-6">
      <div className="flex justify-center">
        <SegmentedControl
          label="Stats layout"
          options={layoutOptions}
          value={layout}
          onValueChange={(next) => setLayout(next as StatsBandLayout)}
        />
      </div>
      <div className="overflow-hidden rounded-panel border border-border bg-surface">
        <StatsBand
          key={layout}
          stats={stats}
          layout={layout}
          title="Fast, steady, and close to everyone"
          description="Measured across every region from October 2025 to September 2026."
        />
      </div>
    </div>
  );
}
