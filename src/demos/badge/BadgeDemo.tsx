import { Sparkles } from "lucide-react";
import { Badge } from "../../components/arsh/components/badge";

export function BadgeDemo() {
  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-3xl">
        <div className="flex flex-wrap items-center justify-center gap-3 rounded-surface border border-border bg-surface p-6 shadow-resting">
          <Badge>Neutral</Badge>
          <Badge tone="success" dot>Active</Badge>
          <Badge tone="info">In review</Badge>
          <Badge tone="warning" outline>Pending</Badge>
          <Badge tone="danger" pill>Blocked</Badge>
          <Badge color="violet" icon={<Sparkles className="size-3" aria-hidden="true" />}>New</Badge>
        </div>
      </div>
    </div>
  );
}
