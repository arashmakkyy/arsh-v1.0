import { Alert } from "../../components/arsh/components/alert";

export function AlertDemo() {
  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-3xl">
        <div className="grid gap-3">
          <Alert tone="info" title="Heads up">Your trial ends in three days. Add a payment method to keep your workspace active.</Alert>
          <Alert tone="success" title="Changes saved">All workspace settings are up to date.</Alert>
          <Alert tone="warning" title="Storage almost full">You have used 92% of your plan's storage.</Alert>
          <Alert tone="danger" title="Payment failed" onDismiss={() => {}}>We could not charge your card ending in 4242.</Alert>
        </div>
      </div>
    </div>
  );
}
