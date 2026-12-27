import { ToastStackProvider, ToastStack, useToastStack } from "../../components/arsh/components/toast-stack";

function ToastTriggers() {
  const { toast } = useToastStack();
  return (
    <div className="flex flex-wrap justify-center gap-2">
      <button
        type="button"
        onClick={() => toast({ type: "success", title: "Changes saved", description: "Your workspace settings are up to date." })}
        className="rounded-control border border-border bg-surface-raised px-3 py-1.5 text-sm font-medium text-foreground shadow-resting"
      >
        Success toast
      </button>
      <button
        type="button"
        onClick={() => toast({ type: "info", title: "New comment", description: "Emma replied to your thread." })}
        className="rounded-control border border-border bg-surface-raised px-3 py-1.5 text-sm font-medium text-foreground shadow-resting"
      >
        Info toast
      </button>
      <button
        type="button"
        onClick={() => toast({ type: "error", title: "Upload failed", description: "The file exceeded the 10 MB limit." })}
        className="rounded-control border border-border bg-surface-raised px-3 py-1.5 text-sm font-medium text-foreground shadow-resting"
      >
        Error toast
      </button>
    </div>
  );
}

export function ToastStackDemo() {
  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-3xl">
        <ToastStackProvider>
          <div className="relative h-[360px] overflow-hidden rounded-surface border border-border bg-surface">
            <div className="grid h-full place-items-center p-6">
              <ToastTriggers />
            </div>
            <ToastStack contained />
          </div>
        </ToastStackProvider>
      </div>
    </div>
  );
}
