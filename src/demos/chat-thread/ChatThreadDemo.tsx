import { avatar } from "../_shared/media";
import { ChatThread } from "../../components/arsh/components/chat-thread";

export function ChatThreadDemo() {
  const participants = [
    { id: "me", name: "Marcus Johnson", avatar: avatar("marcus-johnson") },
    { id: "emma", name: "Emma Collins", avatar: avatar("emma-collins") },
  ];
  const messages = [
    { id: "m1", authorId: "emma", text: "The new checkout flow is ready for review.", createdAt: Date.now() - 3600000, status: "read" as const },
    { id: "m2", authorId: "me", text: "Great — I will take a look this afternoon.", createdAt: Date.now() - 3400000, status: "read" as const },
    { id: "m3", authorId: "emma", text: "Thanks! Focus on the empty state and the mobile layout.", createdAt: Date.now() - 3000000, status: "read" as const },
  ];

  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-3xl">
        <div className="h-[460px] overflow-hidden rounded-surface border border-border bg-surface shadow-resting">
          <ChatThread participants={participants} currentUserId="me" defaultMessages={messages} />
        </div>
      </div>
    </div>
  );
}
