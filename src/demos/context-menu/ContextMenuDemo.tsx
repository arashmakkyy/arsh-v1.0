import { Copy, Download, Pencil, Share2, Trash2 } from "lucide-react";
import { ContextMenu } from "../../components/arsh/components/context-menu";

export function ContextMenuDemo() {
  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-3xl">
        <ContextMenu
          label="File actions"
          items={[
            { id: "rename", label: "Rename", icon: <Pencil className="size-4" aria-hidden="true" /> },
            { id: "duplicate", label: "Duplicate", icon: <Copy className="size-4" aria-hidden="true" /> },
            { id: "share", label: "Share", icon: <Share2 className="size-4" aria-hidden="true" /> },
            { id: "download", label: "Download", icon: <Download className="size-4" aria-hidden="true" /> },
            { id: "delete", label: "Delete", icon: <Trash2 className="size-4" aria-hidden="true" />, destructive: true },
          ]}
        >
          <div className="grid h-56 place-items-center rounded-surface border border-dashed border-border-strong bg-surface text-sm text-secondary">
            Right-click anywhere in this area
          </div>
        </ContextMenu>
      </div>
    </div>
  );
}
