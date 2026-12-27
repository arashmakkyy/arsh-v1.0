import { TreeTable } from "../../components/arsh/components/tree-table";
import type { TreeTableColumn, TreeTableRow } from "../../components/arsh/components/tree-table";

type FileRow = { name: string; kind: string; size: string };

const rows: TreeTableRow<FileRow>[] = [
  {
    id: "src",
    data: { name: "src", kind: "Folder", size: "—" },
    children: [
      {
        id: "components",
        data: { name: "components", kind: "Folder", size: "—" },
        children: [
          { id: "button", data: { name: "button.tsx", kind: "File", size: "4.2 KB" } },
          { id: "dialog", data: { name: "dialog.tsx", kind: "File", size: "6.8 KB" } },
          { id: "tabs", data: { name: "tabs.tsx", kind: "File", size: "7.1 KB" } },
        ],
      },
      {
        id: "blocks",
        data: { name: "blocks", kind: "Folder", size: "—" },
        children: [
          { id: "hero", data: { name: "hero-section.tsx", kind: "File", size: "9.4 KB" } },
          { id: "pricing", data: { name: "plan-comparison.tsx", kind: "File", size: "8.2 KB" } },
        ],
      },
      { id: "foundation", data: { name: "foundation.css", kind: "File", size: "12.6 KB" } },
    ],
  },
  { id: "package", data: { name: "package.json", kind: "File", size: "1.1 KB" } },
  { id: "readme", data: { name: "README.md", kind: "File", size: "3.4 KB" } },
];

const columns: TreeTableColumn<FileRow>[] = [
  {
    id: "name",
    header: "Name",
    sortValue: (data) => data.name,
    cell: (data) => <span className="font-medium text-foreground">{data.name}</span>,
  },
  {
    id: "kind",
    header: "Kind",
    width: "120px",
    cell: (data) => <span className="text-secondary">{data.kind}</span>,
  },
  {
    id: "size",
    header: "Size",
    width: "100px",
    align: "end",
    sortValue: (data) => data.size,
    cell: (data) => <span className="tabular-nums text-secondary">{data.size}</span>,
  },
];

export function TreeTableDemo() {
  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-5xl">
        <TreeTable rows={rows} columns={columns} label="Project files" defaultExpanded={["src", "components"]} selectable rowLabel={(data) => data.name} />
      </div>
    </div>
  );
}
