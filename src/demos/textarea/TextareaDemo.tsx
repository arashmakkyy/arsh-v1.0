import { Textarea } from "../../components/arsh/components/textarea";

export function TextareaDemo() {
  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-md">
        <div className="grid gap-5 rounded-surface border border-border bg-surface p-6 shadow-resting">
          <Textarea label="Release notes" placeholder="What changed in this release?" rows={4} description="Markdown is supported." />
          <Textarea label="Summary" defaultValue="Too short" error="Summaries need at least 20 characters." rows={3} />
        </div>
      </div>
    </div>
  );
}
