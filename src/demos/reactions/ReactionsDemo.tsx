import { Heart, PartyPopper, ThumbsUp } from "lucide-react";
import { Reactions } from "../../components/arsh/components/reactions";

export function ReactionsDemo() {
  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-3xl">
        <div className="flex justify-center rounded-surface border border-border bg-surface p-6 shadow-resting">
          <Reactions
            label="Reactions"
            options={[
              { id: "like", label: "Like", icon: ThumbsUp },
              { id: "love", label: "Love", icon: Heart },
              { id: "celebrate", label: "Celebrate", icon: PartyPopper },
            ]}
            defaultValue={[
              { id: "like", count: 12, reacted: true },
              { id: "love", count: 4, reacted: false },
            ]}
          />
        </div>
      </div>
    </div>
  );
}
