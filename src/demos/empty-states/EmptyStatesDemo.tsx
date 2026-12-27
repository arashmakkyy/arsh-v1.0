import { EmptyStates } from "../../components/arsh/blocks/empty-states";
import { sampleScenes } from "./sample-data";

export function EmptyStatesDemo() {
  return (
    <div className="h-full w-full overflow-auto bg-background p-6">
      <EmptyStates scenes={sampleScenes} />
    </div>
  );
}
