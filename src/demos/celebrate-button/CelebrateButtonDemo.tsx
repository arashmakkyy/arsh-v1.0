import { CelebrateButton } from "../../components/arsh/components/celebrate-button";

export function CelebrateButtonDemo() {
  return (
    <div
      data-accent="blue"
      className="flex min-h-full w-full items-center justify-center bg-background px-4 py-10 text-foreground"
    >
      <a
        href="#celebrate-button-demo"
        className="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-4 focus:rounded-lg focus:bg-surface focus:px-3 focus:py-2 focus:text-sm"
      >
        Skip to demo
      </a>
      <div id="celebrate-button-demo">
        <CelebrateButton
          onAction={() => new Promise((resolve) => window.setTimeout(resolve, 1500))}
          pendingLabel="Publishing"
          successLabel="Published"
        >
          Publish site
        </CelebrateButton>
      </div>
    </div>
  );
}
