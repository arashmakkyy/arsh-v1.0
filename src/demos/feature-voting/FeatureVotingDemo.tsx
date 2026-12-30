import { FeatureVoting } from "../../components/arsh/blocks/feature-voting";

export function FeatureVotingDemo() {
  return (
    <div
      data-accent="blue"
      className="flex min-h-full w-full bg-background px-4 py-8 max-[480px]:px-0 max-[480px]:py-4"
    >
      <div className="m-auto flex w-full justify-center">
        <FeatureVoting description="Vote on what’s next." />
      </div>
    </div>
  );
}
