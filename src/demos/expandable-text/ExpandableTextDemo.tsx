import { ExpandableText } from "../../components/arsh/components/expandable-text";

export function ExpandableTextDemo() {
  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-md">
        <div className="rounded-surface border border-border bg-surface p-5 text-sm leading-6 text-secondary shadow-resting">
          <ExpandableText lines={3}>
            Arsh UI is a source-owned component registry designed for AI-assisted product teams. Every item ships with Tailwind v4 utilities, shared OKLCH tokens, Motion presets, and logical properties so interfaces feel consistent across light, dark, and right-to-left layouts. Copy the files you need, own the source, and compose them freely.
          </ExpandableText>
        </div>
      </div>
    </div>
  );
}
