import { ExpandableCard } from "../../components/arsh/components/expandable-card";

export function ExpandableCardDemo() {
  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-3xl">
        <div className="flex justify-center">
          <ExpandableCard
            title="Quarterly report"
            description="Updated 2 hours ago"
            width={420}
            expandedWidth={640}
          >
            <div className="grid gap-3 text-sm text-secondary">
              <p>Revenue grew 18% quarter over quarter, driven by annual plan upgrades and expansion in mid-market accounts.</p>
              <p>Retention held steady at 94%, while support response times dropped to under two hours.</p>
            </div>
          </ExpandableCard>
        </div>
      </div>
    </div>
  );
}
