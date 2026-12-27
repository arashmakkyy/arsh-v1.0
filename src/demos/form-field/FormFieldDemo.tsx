import { FormField } from "../../components/arsh/components/form-field";

export function FormFieldDemo() {
  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-md">
        <div className="grid gap-5 rounded-surface border border-border bg-surface p-6 shadow-resting">
          <FormField label="Workspace name" hint="Shown in the sidebar and invitations." required>
            {(control) => (
              <input {...control} type="text" defaultValue="Arsh Studio" placeholder="Acme Studio" className="w-full rounded-control border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus-visible:border-accent" />
            )}
          </FormField>
          <FormField label="Workspace slug" error="This slug is already taken.">
            {(control) => (
              <input {...control} type="text" defaultValue="arsh" className="w-full rounded-control border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus-visible:border-accent" />
            )}
          </FormField>
        </div>
      </div>
    </div>
  );
}
