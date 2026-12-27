import { Kbd } from "../../components/arsh/components/kbd";

export function KbdDemo() {
  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-3xl">
        <div className="flex flex-wrap items-center justify-center gap-4 rounded-surface border border-border bg-surface p-6 shadow-resting">
          <Kbd keys="mod+k" />
          <Kbd keys="mod+shift+p" size="md" />
          <Kbd keys={["mod", "enter"]} size="lg" />
          <Kbd>Esc</Kbd>
        </div>
      </div>
    </div>
  );
}
