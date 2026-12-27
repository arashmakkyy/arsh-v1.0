import { RichTextEditor } from "../../components/arsh/components/rich-text-editor";

export function RichTextEditorDemo() {
  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-3xl">
        <div className="overflow-hidden rounded-surface border border-border bg-surface shadow-resting">
          <RichTextEditor
            aria-label="Release notes"
            placeholder="Start writing release notes…"
            defaultMarkdown={"# Release notes\n\n- Added 124 components\n- Migrated 22 blocks\n\nWrite **bold**, _italic_, and links with the toolbar."}
          />
        </div>
      </div>
    </div>
  );
}
