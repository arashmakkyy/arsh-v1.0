import { Popover, PopoverTrigger, PopoverContent, PopoverClose } from "../../components/arsh/components/popover";

export function PopoverDemo() {
  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-3xl">
        <div className="flex justify-center">
          <Popover>
            <PopoverTrigger asChild>
              <button type="button" className="rounded-control border border-border bg-surface-raised px-4 py-2 text-sm font-medium text-foreground shadow-resting">
                Notification settings
              </button>
            </PopoverTrigger>
            <PopoverContent>
              <div className="grid w-72 gap-3">
                <div>
                  <h3 className="text-sm font-medium text-foreground">Notifications</h3>
                  <p className="mt-0.5 text-xs text-secondary">Choose what lands in your inbox.</p>
                </div>
                <label className="flex items-center justify-between gap-3 text-sm text-foreground">
                  Weekly digest
                  <input type="checkbox" defaultChecked className="size-4 accent-accent" />
                </label>
                <label className="flex items-center justify-between gap-3 text-sm text-foreground">
                  Mentions
                  <input type="checkbox" defaultChecked className="size-4 accent-accent" />
                </label>
                <PopoverClose asChild>
                  <button type="button" className="rounded-control bg-accent px-3 py-1.5 text-sm font-medium text-on-accent">
                    Done
                  </button>
                </PopoverClose>
              </div>
            </PopoverContent>
          </Popover>
        </div>
      </div>
    </div>
  );
}
