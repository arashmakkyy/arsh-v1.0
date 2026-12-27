import { FolderOpen } from "lucide-react";
import { EmptyState } from "../../components/arsh/components/empty-state";

export function EmptyStateDemo() {
  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-3xl">
        <div className="rounded-surface border border-border bg-surface p-6 shadow-resting">
          <EmptyState
            icon={<FolderOpen className="size-6" aria-hidden="true" />}
            title="No projects yet"
            description="Create your first project to start organizing components and blocks."
            action={
              <button type="button" className="rounded-control bg-accent px-3 py-1.5 text-sm font-medium text-on-accent">
                New project
              </button>
            }
          />
        </div>
      </div>
    </div>
  );
}
