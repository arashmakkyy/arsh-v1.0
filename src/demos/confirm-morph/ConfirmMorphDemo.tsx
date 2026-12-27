import { Trash2 } from "lucide-react";
import { ConfirmMorph } from "../../components/arsh/components/confirm-morph";

export function ConfirmMorphDemo() {
  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-3xl">
        <div className="flex justify-center">
          <ConfirmMorph
            label="Delete project"
            icon={<Trash2 className="size-4" aria-hidden="true" />}
            prompt="Delete this project and its 12 files?"
            tone="danger"
            onConfirm={async () => {
              await new Promise((resolve) => window.setTimeout(resolve, 900));
            }}
          />
        </div>
      </div>
    </div>
  );
}
