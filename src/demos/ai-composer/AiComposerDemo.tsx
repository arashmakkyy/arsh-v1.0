import { AiComposer } from "../../components/arsh/blocks/ai-composer";

export function AiComposerDemo() {
  return (
    <div className="h-full w-full bg-background">
      <AiComposer greeting="How can I help?" placeholder="Ask anything, / commands, @ context" />
    </div>
  );
}
