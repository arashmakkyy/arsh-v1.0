import { Progress } from "../../components/arsh/components/progress";

export function ProgressDemo() {
  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-md">
        <div className="grid gap-5 rounded-surface border border-border bg-surface p-6 shadow-resting">
          <Progress value={64} label="Importing files" showValue />
          <Progress value={28} label="Storage used" showValue />
        </div>
      </div>
    </div>
  );
}
