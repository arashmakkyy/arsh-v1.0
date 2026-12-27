import { Skeleton } from "../../components/arsh/components/skeleton";

export function SkeletonDemo() {
  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-md">
        <div className="grid gap-4 rounded-surface border border-border bg-surface p-6 shadow-resting">
          <Skeleton lines={3} avatar />
          <Skeleton lines={2} />
        </div>
      </div>
    </div>
  );
}
