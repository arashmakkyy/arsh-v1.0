import { PlanComparison, type PlanComparisonFeature } from "../../components/arsh/blocks/plan-comparison";

const plans = [
  { id: "team", name: "Team", description: "For smaller teams", price: { monthly: 13, yearly: 10 } },
  { id: "studio", name: "Studio", description: "For work across teams", price: { monthly: 27, yearly: 22 } },
] as const;

const features: PlanComparisonFeature[] = [
  { label: "Active projects", values: { team: "Unlimited", studio: "Unlimited" }, shared: true },
  { label: "Shared workspaces", values: { team: "1 workspace", studio: "Unlimited" } },
  { label: "Guest reviewers", values: { team: "5 per project", studio: "Unlimited" } },
  { label: "Version history", values: { team: "30 days", studio: "Unlimited" } },
  { label: "Approval flows", values: { team: false, studio: true } },
  { label: "Custom roles", values: { team: false, studio: true } },
  { label: "Source exports", values: { team: true, studio: true }, shared: true },
  { label: "Support", values: { team: "Email", studio: "Priority email" } },
];

export function PlanComparisonDemo() {
  return (
    <div className="flex h-full w-full items-start justify-center overflow-auto bg-background p-6">
      <PlanComparison
        title="Room for the way you work"
        plans={plans}
        features={features}
        billingNotes={{ monthly: "Billed month to month", yearly: "Billed yearly, save up to 23%" }}
        priceNote="Prices in USD per seat. Yearly plans are billed annually."
      />
    </div>
  );
}
