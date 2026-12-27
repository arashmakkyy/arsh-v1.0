import { BrushChart } from "../../components/arsh/components/brush-chart";

export function BrushChartDemo() {
  const start = new Date(2026, 0, 1).getTime();
  const data = Array.from({ length: 64 }, (_, i) => ({
    date: start + i * 86400000,
    value: Math.round(180 + 60 * Math.sin(i / 6) + i * 1.5),
  }));

  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-5xl">
        <div className="rounded-surface border border-border bg-surface p-5 shadow-resting">
          <BrushChart data={data} label="Daily active users" unit="users" />
        </div>
      </div>
    </div>
  );
}
