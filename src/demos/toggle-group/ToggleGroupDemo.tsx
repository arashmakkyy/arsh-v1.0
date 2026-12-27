import { AlignCenter, AlignLeft, AlignRight, Bold, Italic, Underline } from "lucide-react";
import { ToggleGroup, ToggleGroupItem } from "../../components/arsh/components/toggle-group";

export function ToggleGroupDemo() {
  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-3xl">
        <div className="grid justify-items-center gap-5 rounded-surface border border-border bg-surface p-6 shadow-resting">
          <ToggleGroup label="Text alignment" defaultValue="start">
            <ToggleGroupItem value="start" label="Align start"><AlignLeft className="size-4" aria-hidden="true" /></ToggleGroupItem>
            <ToggleGroupItem value="center" label="Align center"><AlignCenter className="size-4" aria-hidden="true" /></ToggleGroupItem>
            <ToggleGroupItem value="end" label="Align end"><AlignRight className="size-4" aria-hidden="true" /></ToggleGroupItem>
          </ToggleGroup>
          <ToggleGroup type="multiple" label="Text formatting" defaultValue={["bold"]}>
            <ToggleGroupItem value="bold" label="Bold"><Bold className="size-4" aria-hidden="true" /></ToggleGroupItem>
            <ToggleGroupItem value="italic" label="Italic"><Italic className="size-4" aria-hidden="true" /></ToggleGroupItem>
            <ToggleGroupItem value="underline" label="Underline"><Underline className="size-4" aria-hidden="true" /></ToggleGroupItem>
          </ToggleGroup>
        </div>
      </div>
    </div>
  );
}
