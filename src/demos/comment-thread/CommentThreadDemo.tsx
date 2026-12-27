import { avatar } from "../_shared/media";
import { CommentThread } from "../../components/arsh/components/comment-thread";

export function CommentThreadDemo() {
  const currentUser = { id: "me", name: "Marcus Johnson", avatar: avatar("marcus-johnson") };
  const comments = [
    {
      id: "c1",
      author: { id: "emma", name: "Emma Collins", avatar: avatar("emma-collins") },
      body: "Love the new spacing scale. Can we tighten the hero padding on mobile?",
      createdAt: "2h",
    },
    {
      id: "c2",
      author: currentUser,
      body: "Done — updated the hero and the feature grid.",
      createdAt: "1h",
      reactions: [{ emoji: "👍", users: ["emma"] }],
    },
  ];

  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-3xl">
        <div className="rounded-surface border border-border bg-surface p-4 shadow-resting">
          <CommentThread currentUser={currentUser} defaultComments={comments} title="Hero section" />
        </div>
      </div>
    </div>
  );
}
