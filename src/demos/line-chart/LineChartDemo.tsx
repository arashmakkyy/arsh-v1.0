import { LineChart } from "../../components/arsh/components/line-chart";

export function LineChartDemo() {
  const data = ["Mar 2", "Mar 9", "Mar 16", "Mar 23", "Mar 30", "Apr 6", "Apr 13", "Apr 20"].map((label) => ({
    key: label,
    label,
    axisLabel: label,
    values: {},
  }));
  const series = [
    { key: "visits", label: "Visits", area: true },
    { key: "signups", label: "Signups", dashed: true },
  ];
  const chartData = data.map((datum, index) => ({
    ...datum,
    values: {
      visits: Math.round(3200 + index * 260 + Math.sin(index / 1.4) * 380),
      signups: Math.round(420 + index * 46 + Math.cos(index / 1.6) * 90),
    },
  }));

  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-5xl">
        <div className="rounded-surface border border-border bg-surface p-5 shadow-resting">
          <LineChart data={chartData} series={series} label="Signups and visits" />
        </div>
      </div>
    </div>
  );
}
