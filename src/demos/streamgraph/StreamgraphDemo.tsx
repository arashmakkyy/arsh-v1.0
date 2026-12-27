import { Streamgraph } from "../../components/arsh/components/streamgraph";

export function StreamgraphDemo() {
  const series = [
    { key: "billing", label: "Billing" },
    { key: "design", label: "Design" },
    { key: "bugs", label: "Bugs" },
  ];
  const data = ["W1", "W2", "W3", "W4", "W5", "W6", "W7", "W8", "W9", "W10"].map((label, index) => ({
    key: label,
    label,
    axisLabel: label,
    values: {
      billing: Math.round(24 + Math.sin(index / 1.8) * 10 + index),
      design: Math.round(18 + Math.cos(index / 2.2) * 8 + index * 0.6),
      bugs: Math.round(14 + Math.sin(index / 1.3 + 1.5) * 7 + index * 0.4),
    },
  }));

  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-5xl">
        <div className="rounded-surface border border-border bg-surface p-5 shadow-resting">
          <Streamgraph data={data} series={series} label="Support tickets by topic" directLabels />
        </div>
      </div>
    </div>
  );
}
