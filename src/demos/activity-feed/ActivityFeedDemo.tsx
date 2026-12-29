import { ActivityFeed } from "../../components/arsh/blocks/activity-feed";

export function ActivityFeedDemo() {
  return (
    <div className="flex h-full w-full items-start justify-center bg-background pt-4 sm:px-16 sm:pt-[86px]">
      <div className="h-[470px] w-full max-w-[760px] sm:h-[486px]">
        <ActivityFeed today="2026-09-24" />
      </div>
    </div>
  );
}
