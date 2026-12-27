import { AnnouncementBar } from "../../components/arsh/components/announcement-bar";

export function AnnouncementBarDemo() {
  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-3xl">
        <div className="overflow-hidden rounded-surface border border-border">
          <AnnouncementBar
            id="demo-announcement"
            controls
            autoPlay={false}
            messages={[
              { id: "launch", message: "Arsh UI 2.0 is here — 146 refreshed components and blocks.", action: { label: "Read the notes", href: "#" } },
              { id: "sale", message: "Save 20% on annual plans this week.", action: { label: "View pricing", href: "#" } },
            ]}
          />
        </div>
      </div>
    </div>
  );
}
