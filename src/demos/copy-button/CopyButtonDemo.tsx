import { CopyButton } from "../../components/arsh/components/copy-button";

export function CopyButtonDemo() {
  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-3xl">
        <div className="flex flex-wrap items-center justify-center gap-3 rounded-surface border border-border bg-surface p-6 shadow-resting">
          <CopyButton value="npm install @arsh/ui" label="Copy command" variant="outline" />
          <CopyButton value="arsh-ui-2.0" iconOnly />
        </div>
      </div>
    </div>
  );
}
