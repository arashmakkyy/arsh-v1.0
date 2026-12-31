import { LineReplay } from "../../components/arsh/blocks/line-replay";

export function LineReplayDemo() {
  return (
    <div className="h-full w-full overflow-auto bg-background">
      <div className="mx-auto w-full max-w-[682px] px-4 py-6">
        <LineReplay description="Visitors every five minutes · Sep 8, 2026 · Pacific time" />
      </div>
    </div>
  );
}
