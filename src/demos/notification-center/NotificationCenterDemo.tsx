import { NotificationCenter, type NotificationItem } from "../../components/arsh/blocks/notification-center";

const notifications: NotificationItem[] = [
  { id: "n1", title: "Maya shared a workspace", description: "Northwind launch is ready for review.", time: "2m", tone: "info" },
  { id: "n2", title: "Deployment succeeded", description: "v2.4.0 is live in production.", time: "18m", tone: "success", read: true },
  { id: "n3", title: "Usage reached 80%", description: "Your team is close to the monthly request limit.", time: "1h", tone: "warning" },
  { id: "n4", title: "Weekly digest is ready", description: "Three projects changed while you were away.", time: "Yesterday", read: true },
];

export function NotificationCenterDemo() {
  return (
    <div className="flex h-full w-full items-start justify-center bg-background p-8">
      <div className="flex w-full max-w-md items-center justify-between gap-4 rounded-panel border border-border bg-surface p-4">
        <div>
          <p className="text-sm font-medium text-foreground">Workspace activity</p>
          <p className="text-xs text-muted-foreground">Open the bell to review and dismiss notifications.</p>
        </div>
        <NotificationCenter notifications={notifications} />
      </div>
    </div>
  );
}
