import { Drawer, DrawerTrigger, DrawerContent } from "../../components/arsh/components/drawer";

export function DrawerDemo() {
  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-3xl">
        <div className="flex justify-center">
          <Drawer>
            <DrawerTrigger asChild>
              <button type="button" className="rounded-control border border-border bg-surface-raised px-4 py-2 text-sm font-medium text-foreground shadow-resting">
                Open drawer
              </button>
            </DrawerTrigger>
            <DrawerContent title="Filters" description="Narrow results by status and owner." side="right">
              <div className="grid gap-4 text-sm text-secondary">
                <p>Choose filters for the current view. Changes apply immediately.</p>
                <div className="grid gap-2">
                  {["Active", "Paused", "Draft"].map((label) => (
                    <label key={label} className="flex items-center gap-2 rounded-control border border-border bg-surface px-3 py-2 text-foreground">
                      <input type="checkbox" defaultChecked={label === "Active"} className="size-4 accent-accent" />
                      {label}
                    </label>
                  ))}
                </div>
              </div>
            </DrawerContent>
          </Drawer>
        </div>
      </div>
    </div>
  );
}
