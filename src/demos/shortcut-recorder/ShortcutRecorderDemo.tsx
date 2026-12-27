import { ShortcutRecorder } from "../../components/arsh/components/shortcut-recorder";

export function ShortcutRecorderDemo() {
  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-md">
        <ShortcutRecorder label="Command shortcut" defaultValue="mod+shift+k" description="Press the shortcut to record a new one." />
      </div>
    </div>
  );
}
