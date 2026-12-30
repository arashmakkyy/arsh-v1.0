import { CodeReview } from "../../components/arsh/blocks/code-review";

export function CodeReviewDemo() {
  return (
    <div data-accent="blue" className="grid min-h-full w-full place-items-center bg-background px-4 py-8">
      <div className="w-full max-w-[760px]">
        <CodeReview />
      </div>
    </div>
  );
}
