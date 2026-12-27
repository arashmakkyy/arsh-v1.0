import { Archive, Forward, Trash2 } from "lucide-react";
import { ExpandingButtonGroup } from "../../components/arsh/components/expanding-button-group";

export function ExpandingButtonGroupDemo() {
  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-3xl">
        <div className="flex justify-center rounded-surface border border-border bg-surface p-6 shadow-resting">
          <ExpandingButtonGroup
            label="Message actions"
            items={[
              { id: "archive", label: "Archive", icon: <Archive className="size-4" aria-hidden="true" />, doneLabel: "Archived" },
              { id: "forward", label: "Forward", icon: <Forward className="size-4" aria-hidden="true" /> },
              { id: "delete", label: "Delete", icon: <Trash2 className="size-4" aria-hidden="true" />, tone: "danger" },
            ]}
          />
        </div>
      </div>
    </div>
  );
}
