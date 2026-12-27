import { Ridgeline } from "../../components/arsh/components/ridgeline";

export function RidgelineDemo() {
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const series = days.map((label, row) => ({
    id: label.toLowerCase(),
    label,
    values: Array.from({ length: 24 }, (_, i) => 18 + row * 3 + Math.sin(i / 2 + row) * 6 + Math.cos(i * 1.7) * 2.4),
  }));

  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-5xl">
        <div className="rounded-surface border border-border bg-surface p-5 shadow-resting">
          <Ridgeline series={series} label="Daily temperatures" unit="°C" tint />
        </div>
      </div>
    </div>
  );
}
