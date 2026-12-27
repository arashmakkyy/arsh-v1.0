import { ResizablePanels, ResizablePanel } from "../../components/arsh/components/resizable-panels";

export function ResizablePanelsDemo() {
  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-5xl">
        <div className="h-[360px] overflow-hidden rounded-surface border border-border shadow-resting">
          <ResizablePanels label="Workspace layout">
            <ResizablePanel id="sidebar" label="Sidebar" defaultSize={24} minSize={160} collapsible>
              <div className="h-full border-e border-border bg-surface-muted p-4 text-sm text-secondary">
                <p className="font-medium text-foreground">Workspace</p>
                <ul className="mt-3 grid gap-1.5">
                  <li>Overview</li>
                  <li>Components</li>
                  <li>Blocks</li>
                </ul>
              </div>
            </ResizablePanel>
            <ResizablePanel id="canvas" label="Canvas" defaultSize={52} minSize={240}>
              <div className="grid h-full place-items-center bg-surface p-6 text-center text-sm text-secondary">
                Drag the dividers to resize the panes.
              </div>
            </ResizablePanel>
            <ResizablePanel id="inspector" label="Inspector" defaultSize={24} minSize={160}>
              <div className="h-full border-s border-border bg-surface-muted p-4 text-sm text-secondary">
                <p className="font-medium text-foreground">Inspector</p>
                <p className="mt-2">Spacing, radius, and motion tokens.</p>
              </div>
            </ResizablePanel>
          </ResizablePanels>
        </div>
      </div>
    </div>
  );
}
