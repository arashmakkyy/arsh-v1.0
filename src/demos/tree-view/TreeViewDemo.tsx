import { FileCode, FileText, Folder } from "lucide-react";
import { TreeView } from "../../components/arsh/components/tree-view";

export function TreeViewDemo() {
  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-md">
        <div className="rounded-surface border border-border bg-surface p-4 shadow-resting">
          <TreeView
            aria-label="Project files"
            defaultExpandedIds={["src", "components"]}
            nodes={[
              {
                id: "src",
                label: "src",
                icon: <Folder className="size-4" aria-hidden="true" />,
                children: [
                  {
                    id: "components",
                    label: "components",
                    icon: <Folder className="size-4" aria-hidden="true" />,
                    children: [
                      { id: "button", label: "button.tsx", icon: <FileCode className="size-4" aria-hidden="true" /> },
                      { id: "dialog", label: "dialog.tsx", icon: <FileCode className="size-4" aria-hidden="true" /> },
                    ],
                  },
                  { id: "foundation", label: "foundation.css", icon: <FileText className="size-4" aria-hidden="true" /> },
                ],
              },
              { id: "readme", label: "README.md", icon: <FileText className="size-4" aria-hidden="true" /> },
            ]}
          />
        </div>
      </div>
    </div>
  );
}
