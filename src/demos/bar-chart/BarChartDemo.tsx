import { BarChart } from "../../components/arsh/components/bar-chart";

export function BarChartDemo() {
  const data = [
    { key: "mon", label: "Monday", axisLabel: "Mon", value: 42 },
    { key: "tue", label: "Tuesday", axisLabel: "Tue", value: 58 },
    { key: "wed", label: "Wednesday", axisLabel: "Wed", value: 51 },
    { key: "thu", label: "Thursday", axisLabel: "Thu", value: 74 },
    { key: "fri", label: "Friday", axisLabel: "Fri", value: 66 },
    { key: "sat", label: "Saturday", axisLabel: "Sat", value: 38 },
    { key: "sun", label: "Sunday", axisLabel: "Sun", value: 47 },
  ];

  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-5xl">
        <div className="rounded-surface border border-border bg-surface p-5 shadow-resting">
          <BarChart data={data} label="Active minutes" period="Sep 15 – 21, 2026" unit="min" showAverage />
        </div>
      </div>
    </div>
  );
}
