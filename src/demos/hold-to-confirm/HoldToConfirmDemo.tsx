import { HoldToConfirm } from "../../components/arsh/components/hold-to-confirm";

export function HoldToConfirmDemo() {
  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-3xl">
        <div className="flex justify-center">
          <HoldToConfirm label="Hold to delete project" confirmedLabel="Deleted" tone="danger" onConfirm={() => {}} />
        </div>
      </div>
    </div>
  );
}
