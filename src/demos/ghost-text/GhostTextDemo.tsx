import { GhostText } from "../../components/arsh/components/ghost-text";

export function GhostTextDemo() {
  return (
    <div
      data-accent="blue"
      className="flex min-h-full w-full items-center justify-center p-6 max-[520px]:px-6"
    >
      <a href="#ghost-text-demo" className="sr-only focus:not-sr-only">Skip to editor</a>
      <GhostText />
      <a href="#ghost-text-demo-end" className="sr-only focus:not-sr-only">End of editor</a>
    </div>
  );
}
