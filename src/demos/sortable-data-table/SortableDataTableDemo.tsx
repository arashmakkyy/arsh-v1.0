import { SortableDataTable } from "../../components/arsh/components/sortable-data-table";

export function SortableDataTableDemo() {
  const rows = [
    { id: "arsh", name: "Arsh UI", owner: "Emma Collins", items: 146, status: "Active" },
    { id: "lumen", name: "Lumen", owner: "Marcus Johnson", items: 38, status: "Active" },
    { id: "harbour", name: "Harbour", owner: "Jasmine Brooks", items: 24, status: "Paused" },
    { id: "fieldnotes", name: "Field Notes", owner: "Olivia Bennett", items: 19, status: "Draft" },
    { id: "atlas", name: "Atlas", owner: "Sofia Ramirez", items: 57, status: "Active" },
  ];
  const columns = [
    { key: "name", label: "Project", sortable: true },
    { key: "owner", label: "Owner", sortable: true },
    { key: "items", label: "Items", sortable: true, numeric: true },
    { key: "status", label: "Status" },
  ];

  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-5xl">
        <SortableDataTable rows={rows} columns={columns} rowKey="id" caption="Projects" selectable itemName={{ one: "project", other: "projects" }} />
      </div>
    </div>
  );
}
