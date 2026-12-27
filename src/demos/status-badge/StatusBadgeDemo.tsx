import { CheckCircle2, Sparkles } from "lucide-react";
import { StatusBadge } from "../../components/arsh/components/status-badge";

export function StatusBadgeDemo() {
  return (
    <div className="flex h-full w-full items-center justify-center p-8">
      <div className="flex flex-wrap items-center gap-3 rounded-surface border border-border bg-surface p-6 shadow-resting">
        <StatusBadge label="Neutral" tone="neutral" />
        <StatusBadge label="Active" tone="success" icon={<CheckCircle2 className="size-3.5" />} />
        <StatusBadge label="Pending" tone="warning" />
        <StatusBadge label="At risk" tone="danger" />
        <StatusBadge label="In review" tone="info" />
        <StatusBadge label="Featured" tone="accent" icon={<Sparkles className="size-3.5" />} />
      </div>
    </div>
  );
}
