import { useState } from "react";
import { FilterToolbar } from "../../components/arsh/components/filter-toolbar";

export function FilterToolbarDemo() {
  const [filters, setFilters] = useState<Array<{ id: string; label: string; value?: string }>>([
    { id: "status", label: "Status", value: "Active" },
    { id: "owner", label: "Owner", value: "Emma Collins" },
  ]);

  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-3xl">
        <div className="rounded-surface border border-border bg-surface p-5 shadow-resting">
          <FilterToolbar
            filters={filters}
            onRemove={(id) => setFilters((previous) => previous.filter((filter) => filter.id !== id))}
            onClearAll={() => setFilters([])}
            addFilter={{
              fields: [
                { id: "status", label: "Status", options: ["Active", "Paused", "Draft"] },
                {
                  id: "owner",
                  label: "Owner",
                  options: [
                    { value: "emma", label: "Emma Collins" },
                    { value: "marcus", label: "Marcus Johnson" },
                    { value: "jasmine", label: "Jasmine Brooks" },
                  ],
                },
              ],
              onAdd: (filter) => setFilters((previous) => [...previous.filter((item) => item.id !== filter.id), filter]),
            }}
          />
        </div>
      </div>
    </div>
  );
}
