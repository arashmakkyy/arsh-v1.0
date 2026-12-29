import { PadlockToggle } from "../../components/arsh/components/padlock-toggle";

export function PadlockToggleDemo() {
  return (
    <div
      data-accent="blue"
      className="flex min-h-full w-full items-center justify-center bg-background px-4 py-10 text-foreground"
    >
      <a
        href="#padlock-toggle-demo"
        className="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-4 focus:rounded-lg focus:bg-surface focus:px-3 focus:py-2 focus:text-sm"
      >
        Skip to demo
      </a>
      <div id="padlock-toggle-demo" className="w-[420px] max-w-full">
        <PadlockToggle
          onDescription="Invited members only"
          offDescription="Anyone with the link"
        />
      </div>
    </div>
  );
}
