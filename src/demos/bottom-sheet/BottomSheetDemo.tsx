import { BottomSheet } from "../../components/arsh/components/bottom-sheet";

export function BottomSheetDemo() {
  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-3xl">
        <div className="flex justify-center">
          <BottomSheet
            title="Share workspace"
            description="Invite teammates to collaborate on this project."
            trigger={
              <button type="button" className="rounded-control border border-border bg-surface-raised px-4 py-2 text-sm font-medium text-foreground shadow-resting">
                Open bottom sheet
              </button>
            }
          >
            <div className="grid gap-3 text-sm text-secondary">
              <p>Anyone with the link can view this workspace. You can change access at any time.</p>
              <div className="flex items-center justify-between rounded-control border border-border bg-surface px-3 py-2">
                <span className="font-medium text-foreground">workspace/arsh-ui</span>
                <span className="text-xs text-muted">Can view</span>
              </div>
            </div>
          </BottomSheet>
        </div>
      </div>
    </div>
  );
}
