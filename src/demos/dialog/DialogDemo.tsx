import { Dialog, DialogTrigger, DialogClose, DialogContent } from "../../components/arsh/components/dialog";

export function DialogDemo() {
  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-3xl">
        <div className="flex justify-center">
          <Dialog>
            <DialogTrigger asChild>
              <button type="button" className="rounded-control border border-border bg-surface-raised px-4 py-2 text-sm font-medium text-foreground shadow-resting">
                Invite teammates
              </button>
            </DialogTrigger>
            <DialogContent title="Invite teammates" description="They will receive an email with a link to join this workspace.">
              <div className="grid gap-3 text-sm text-secondary">
                <label className="grid gap-1.5">
                  <span className="text-xs font-medium text-foreground">Email address</span>
                  <input type="email" placeholder="teammate@example.com" className="rounded-control border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus-visible:border-accent" />
                </label>
                <p>Invitations expire after seven days.</p>
              </div>
              <div className="mt-5 flex justify-end gap-2">
                <DialogClose asChild>
                  <button type="button" className="rounded-control border border-border bg-background px-3 py-1.5 text-sm font-medium text-foreground">
                    Cancel
                  </button>
                </DialogClose>
                <DialogClose asChild>
                  <button type="button" className="rounded-control bg-accent px-3 py-1.5 text-sm font-medium text-on-accent">
                    Send invite
                  </button>
                </DialogClose>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>
    </div>
  );
}
