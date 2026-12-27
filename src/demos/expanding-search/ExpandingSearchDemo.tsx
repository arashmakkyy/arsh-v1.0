import { FileText, Folder, Users } from "lucide-react";
import { ExpandingSearch } from "../../components/arsh/components/expanding-search";

export function ExpandingSearchDemo() {
  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-3xl">
        <div className="flex min-h-72 justify-center rounded-surface border border-border bg-surface p-6 shadow-resting">
          <ExpandingSearch
            label="Search projects and docs"
            anchor="center"
            items={[
              { id: "1", title: "Design tokens", meta: "Doc · Updated 2h ago", group: "Docs", icon: <FileText className="size-4" aria-hidden="true" />, keywords: ["color", "foundation"] },
              { id: "2", title: "Arsh UI", meta: "Project · 146 items", group: "Projects", icon: <Folder className="size-4" aria-hidden="true" />, keywords: ["registry"] },
              { id: "3", title: "Emma Collins", meta: "Product designer", group: "People", icon: <Users className="size-4" aria-hidden="true" /> },
            ]}
          />
        </div>
      </div>
    </div>
  );
}
