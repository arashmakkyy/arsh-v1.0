import { ColorPicker } from "../../components/arsh/components/color-picker";

export function ColorPickerDemo() {
  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-md">
        <div className="rounded-surface border border-border bg-surface p-5 shadow-resting">
          <ColorPicker defaultValue="#6366f1" label="Accent" />
        </div>
      </div>
    </div>
  );
}
