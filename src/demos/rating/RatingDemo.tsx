import { Rating } from "../../components/arsh/components/rating";

export function RatingDemo() {
  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-md">
        <div className="flex justify-center rounded-surface border border-border bg-surface p-6 shadow-resting">
          <Rating label="Product rating" defaultValue={4} showValue allowHalf allowClear />
        </div>
      </div>
    </div>
  );
}
