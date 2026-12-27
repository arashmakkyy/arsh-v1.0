import { ActivityHeatmap } from "../../components/arsh/components/activity-heatmap";

export function ActivityHeatmapDemo() {
  const days = Array.from({ length: 112 }, (_, i) => {
    const date = new Date(2026, 0, 5 + i);
    const key = [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"), String(date.getDate()).padStart(2, "0")].join("-");
    return { date: key, count: Math.max(0, Math.round(5 + 4 * Math.sin(i / 4) + ((i * 7) % 5) - 2)) };
  });

  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-3xl">
        <div className="rounded-surface border border-border bg-surface p-5 shadow-resting">
          <ActivityHeatmap days={days} label="Contributions in the last 16 weeks" period="Jan – Apr 2026" unit={{ one: "contribution", other: "contributions" }} />
        </div>
      </div>
    </div>
  );
}
