import { UsageMeter } from "../../components/arsh/components/usage-meter";

export function UsageMeterDemo() {
  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-md">
        <div className="rounded-surface border border-border bg-surface p-6 shadow-resting">
          <UsageMeter
            label="Workspace storage"
            unit="GB"
            limit={50}
            segments={[
              { id: "components", label: "Components", value: 12.4 },
              { id: "blocks", label: "Blocks", value: 6.8 },
              { id: "media", label: "Media", value: 18.2 },
            ]}
          />
        </div>
      </div>
    </div>
  );
}
