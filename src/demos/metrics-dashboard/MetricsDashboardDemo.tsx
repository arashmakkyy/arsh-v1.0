import { MetricsDashboard } from "../../components/arsh/screens/metrics-dashboard";

export function MetricsDashboardDemo() {
  return (
    <div className="h-full min-h-0 w-full">
      <MetricsDashboard defaultRange="30d" />
    </div>
  );
}
