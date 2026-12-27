import { Tooltip } from "../../components/arsh/components/tooltip";

export function TooltipDemo() {
  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-3xl">
        <div className="flex flex-wrap items-center justify-center gap-4 rounded-surface border border-border bg-surface p-8 shadow-resting">
          <Tooltip content="Copy to clipboard">
            <button type="button" className="rounded-control border border-border bg-surface-raised px-3 py-1.5 text-sm font-medium text-foreground shadow-resting">
              Copy link
            </button>
          </Tooltip>
          <Tooltip content="Opens in a new tab" side="bottom">
            <button type="button" className="rounded-control border border-border bg-background px-3 py-1.5 text-sm font-medium text-foreground">
              Preview
            </button>
          </Tooltip>
        </div>
      </div>
    </div>
  );
}
