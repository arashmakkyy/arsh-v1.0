import { TagInput } from "../../components/arsh/components/tag-input";

export function TagInputDemo() {
  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-md">
        <TagInput label="Tags" defaultValue={["design", "motion"]} placeholder="Add a tag…" description="Press Enter or comma to add a tag." />
      </div>
    </div>
  );
}
