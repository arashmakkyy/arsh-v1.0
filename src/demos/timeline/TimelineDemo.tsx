import { avatar } from "../_shared/media";
import { Timeline } from "../../components/arsh/components/timeline";

export function TimelineDemo() {
  const now = Date.now();
  const events = [
    {
      id: "e1",
      at: now - 1000 * 60 * 8,
      actor: "Emma Collins",
      title: "merged Checkout redesign into main",
      meta: "Pull request #482",
      avatar: avatar("emma-collins"),
      detail: <p className="text-sm text-secondary">Includes the new address form, saved cards, and a shorter mobile summary.</p>,
    },
    {
      id: "e2",
      at: now - 1000 * 60 * 42,
      actor: "Marcus Johnson",
      title: "deployed preview to staging",
      meta: "Build #1290",
      avatar: avatar("marcus-johnson"),
    },
    {
      id: "e3",
      at: now - 1000 * 60 * 60 * 3,
      actor: "Jasmine Brooks",
      title: "updated the design tokens",
      meta: "4 files changed",
      avatar: avatar("jasmine-brooks"),
    },
  ];

  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-3xl">
        <div className="rounded-surface border border-border bg-surface p-5 shadow-resting">
          <Timeline events={events} now={now} label="Project activity" maxHeight={380} />
        </div>
      </div>
    </div>
  );
}
