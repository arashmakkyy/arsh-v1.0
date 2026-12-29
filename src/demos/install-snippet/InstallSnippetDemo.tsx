import { InstallSnippet } from "../../components/arsh/components/install-snippet";

export function InstallSnippetDemo() {
  return (
    <div
      data-accent="blue"
      className="flex min-h-full w-full items-center justify-center p-6 max-sm:p-4"
    >
      <InstallSnippet
        title="Set up Lumen"
        description={null}
        version={null}
        keyPlaceholder="DEMO_KEY"
      />
    </div>
  );
}
