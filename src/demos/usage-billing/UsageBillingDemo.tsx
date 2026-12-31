import { UsageBilling } from "../../components/arsh/blocks/usage-billing";

export function UsageBillingDemo() {
  return (
    <div data-accent="blue" className="min-h-full w-full bg-background">
      <UsageBilling defaultAlerts={[]} invoices={[]} />
    </div>
  );
}
