import { ImageCompare } from "../../components/arsh/components/image-compare";

export function ImageCompareDemo() {
  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-3xl">
        <div className="overflow-hidden rounded-surface border border-border shadow-resting">
          <ImageCompare
            label="Compare revisions"
            defaultPosition={45}
            aspectRatio="16 / 9"
            labels={["Before", "After"]}
            before={<div className="grid h-full w-full place-items-center bg-surface-muted text-sm font-medium text-secondary">Before</div>}
            after={<div className="grid h-full w-full place-items-center bg-accent/15 text-sm font-medium text-accent">After</div>}
          />
        </div>
      </div>
    </div>
  );
}
