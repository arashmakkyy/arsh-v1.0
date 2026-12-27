import { Bold, Italic, Link2, Underline } from "lucide-react";
import { FloatingButtonGroup } from "../../components/arsh/components/floating-button-group";

export function FloatingButtonGroupDemo() {
  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-3xl">
        <div className="flex justify-center rounded-surface border border-border bg-surface p-8 shadow-resting">
          <FloatingButtonGroup
            label="Text formatting"
            variant="floating"
            iconOnly
            items={[
              { id: "bold", label: "Bold", icon: <Bold className="size-4" aria-hidden="true" />, shortcut: "mod+b" },
              { id: "italic", label: "Italic", icon: <Italic className="size-4" aria-hidden="true" />, shortcut: "mod+i" },
              { id: "underline", label: "Underline", icon: <Underline className="size-4" aria-hidden="true" />, shortcut: "mod+u" },
              { type: "separator" },
              { id: "link", label: "Link", icon: <Link2 className="size-4" aria-hidden="true" />, shortcut: "mod+k" },
            ]}
          />
        </div>
      </div>
    </div>
  );
}
