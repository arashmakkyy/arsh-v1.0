import { JsonViewer } from "../../components/arsh/components/json-viewer";

export function JsonViewerDemo() {
  const data = {
    release: "2.0.0",
    published: true,
    counts: { components: 126, blocks: 22, screens: 0 },
    themes: ["light", "dark"],
    maintainers: [
      { name: "Emma Collins", role: "Design" },
      { name: "Marcus Johnson", role: "Engineering" },
    ],
  };

  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-3xl">
        <div className="overflow-hidden rounded-surface border border-border shadow-resting">
          <JsonViewer data={data} rootName="release" defaultExpandDepth={2} searchable copyable />
        </div>
      </div>
    </div>
  );
}
