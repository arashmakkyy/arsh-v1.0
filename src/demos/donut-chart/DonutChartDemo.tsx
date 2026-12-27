import { DonutChart } from "../../components/arsh/components/donut-chart";

export function DonutChartDemo() {
  const data = [
    { key: "organic", label: "Organic search", value: 4820 },
    { key: "direct", label: "Direct", value: 3140 },
    { key: "referral", label: "Referral", value: 1960 },
    { key: "social", label: "Social", value: 1240 },
    { key: "email", label: "Email", value: 860 },
  ];

  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-5xl">
        <div className="rounded-surface border border-border bg-surface p-5 shadow-resting">
          <DonutChart data={data} label="Visits by source" unit="visits" totalLabel="Total" />
        </div>
      </div>
    </div>
  );
}
