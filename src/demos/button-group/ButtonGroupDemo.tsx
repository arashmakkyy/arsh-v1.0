import { ButtonGroup } from "../../components/arsh/components/button-group";

export function ButtonGroupDemo() {
  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-3xl">
        <div className="flex justify-center">
          <ButtonGroup
            label="Document actions"
            items={[
              { id: "share", label: "Share", reserve: ["Copied"] },
              { id: "copy", label: "Copy" },
              { id: "export", label: "Export" },
            ]}
            menu={{
              label: "More actions",
              items: [
                { id: "rename", label: "Rename" },
                { id: "duplicate", label: "Duplicate" },
                { id: "delete", label: "Delete", destructive: true },
              ],
            }}
          />
        </div>
      </div>
    </div>
  );
}
