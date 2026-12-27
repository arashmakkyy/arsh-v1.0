import { ActionSwap } from "../../components/arsh/components/action-swap";

export function ActionSwapDemo() {
  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-3xl">
        <div className="flex justify-center">
          <ActionSwap
            defaultValue="draft"
            states={[
              { id: "draft", label: "Draft" },
              { id: "review", label: "In review", tone: "warning", pendingLabel: "Sending" },
              { id: "published", label: "Published", tone: "success", holdFor: 1800 },
            ]}
            onAction={async () => {
              await new Promise((resolve) => window.setTimeout(resolve, 550));
            }}
          />
        </div>
      </div>
    </div>
  );
}
