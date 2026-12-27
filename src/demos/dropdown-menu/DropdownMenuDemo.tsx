import { Archive, Copy, Pencil, Trash2 } from "lucide-react";
import { DropdownMenu } from "../../components/arsh/components/dropdown-menu";

export function DropdownMenuDemo() {
  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-3xl">
        <div className="flex justify-center">
          <DropdownMenu
            label="Actions"
            items={[
              { label: "Rename", icon: <Pencil className="size-4" aria-hidden="true" /> },
              { label: "Duplicate", icon: <Copy className="size-4" aria-hidden="true" /> },
              { label: "Archive", icon: <Archive className="size-4" aria-hidden="true" /> },
              { label: "Delete", icon: <Trash2 className="size-4" aria-hidden="true" />, destructive: true, separatorBefore: true },
            ]}
          />
        </div>
      </div>
    </div>
  );
}
