import { SlopeChart } from "../../components/arsh/components/slope-chart";

export function SlopeChartDemo() {
  const data = [
    { key: "organic", label: "Organic search", start: 3.8, end: 4.6 },
    { key: "referral", label: "Referral", start: 5.1, end: 6.8 },
    { key: "social", label: "Social", start: 2.4, end: 2.1 },
    { key: "email", label: "Email", start: 4.2, end: 5.4 },
    { key: "paid", label: "Paid ads", start: 3.1, end: 2.7 },
  ];

  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-5xl">
        <div className="rounded-surface border border-border bg-surface p-5 shadow-resting">
          <SlopeChart data={data} label="Conversion rate by channel" startLabel="Q1" endLabel="Q2" highlightKey="referral" formatValue={(value) => value.toFixed(1) + "%"} ranks />
        </div>
      </div>
    </div>
  );
}
