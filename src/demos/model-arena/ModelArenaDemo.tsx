import { ModelArena } from "../../components/arsh/blocks/model-arena";

export function ModelArenaDemo() {
  return (
    <div className="h-full w-full overflow-auto bg-background" data-accent="blue">
      <div className="mx-auto w-full max-w-[801px] px-4 py-6">
        <ModelArena />
      </div>
    </div>
  );
}
