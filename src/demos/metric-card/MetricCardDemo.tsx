import { MetricCard } from "../../components/arsh/components/metric-card";

export function MetricCardDemo() {
  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-sm">
        <MetricCard label="Active users" value={12480} suffix=" users" context="vs. last month" change="+8.2%" />
      </div>
    </div>
  );
}
