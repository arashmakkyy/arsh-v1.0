import { WaffleChart } from "../../components/arsh/components/waffle-chart";

export function WaffleChartDemo() {
  const data = [
    { key: "hydro", label: "Hydro", value: 38 },
    { key: "wind", label: "Wind", value: 27 },
    { key: "solar", label: "Solar", value: 19 },
    { key: "nuclear", label: "Nuclear", value: 11 },
    { key: "gas", label: "Gas", value: 5 },
  ];

  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-5xl">
        <div className="rounded-surface border border-border bg-surface p-5 shadow-resting">
          <WaffleChart data={data} label="Electricity generation" unit="TWh" />
        </div>
      </div>
    </div>
  );
}
