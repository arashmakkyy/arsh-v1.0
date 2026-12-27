import { Treemap } from "../../components/arsh/components/treemap";

export function TreemapDemo() {
  const data = {
    id: "root",
    label: "Revenue",
    children: [
      {
        id: "subscriptions",
        label: "Subscriptions",
        children: [
          { id: "team", label: "Team", value: 420, color: 18 },
          { id: "pro", label: "Pro", value: 310, color: 12 },
          { id: "enterprise", label: "Enterprise", value: 240, color: 24 },
        ],
      },
      {
        id: "services",
        label: "Services",
        children: [
          { id: "onboarding", label: "Onboarding", value: 140, color: 8 },
          { id: "support", label: "Support", value: 90, color: -4 },
        ],
      },
      {
        id: "marketplace",
        label: "Marketplace",
        children: [
          { id: "templates", label: "Templates", value: 120, color: 15 },
          { id: "blocks", label: "Blocks", value: 80, color: 6 },
        ],
      },
    ],
  };

  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-5xl">
        <div className="rounded-surface border border-border bg-surface p-5 shadow-resting">
          <Treemap data={data} label="Revenue by product" colorLabel="Growth" formatValue={(value) => "$" + value + "K"} formatColor={(value) => value + "%"} height={320} />
        </div>
      </div>
    </div>
  );
}
