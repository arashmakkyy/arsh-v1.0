import { people } from "../_shared/media";
import { MentionInput } from "../../components/arsh/components/mention-input";

export function MentionInputDemo() {
  const mentionPeople = people.slice(0, 5).map((person) => ({
    id: person.id,
    name: person.name,
    role: person.role,
    avatar: person.src,
  }));
  const channels = [
    { id: "design", name: "design", description: "Design critiques and reviews", members: 14 },
    { id: "engineering", name: "engineering", description: "Engineering updates", members: 28 },
  ];

  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-3xl">
        <div className="rounded-surface border border-border bg-surface p-5 shadow-resting">
          <MentionInput
            aria-label="Message"
            people={mentionPeople}
            channels={channels}
            placeholder="Write a message. Type @ to mention a person or # for a channel."
            minRows={3}
            maxRows={6}
          />
        </div>
      </div>
    </div>
  );
}
