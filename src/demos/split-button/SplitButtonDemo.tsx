import { Send } from "lucide-react";
import { SplitButton } from "../../components/arsh/components/split-button";

export function SplitButtonDemo() {
  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-3xl">
        <div className="flex justify-center">
          <SplitButton
            label="Publish"
            icon={<Send className="size-4" aria-hidden="true" />}
            actions={[
              { label: "Publish as draft" },
              { label: "Schedule publish" },
              { label: "Discard changes", destructive: true },
            ]}
          />
        </div>
      </div>
    </div>
  );
}
