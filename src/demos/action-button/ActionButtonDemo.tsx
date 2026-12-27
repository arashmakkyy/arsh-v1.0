import { ActionButton } from "../../components/arsh/components/action-button";

export function ActionButtonDemo() {
  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-3xl">
        <div className="flex justify-center">
          <ActionButton
            label="Publish release"
            pendingLabel="Publishing"
            successLabel="Published"
            onAction={async () => {
              await new Promise((resolve) => window.setTimeout(resolve, 700));
            }}
          />
        </div>
      </div>
    </div>
  );
}
