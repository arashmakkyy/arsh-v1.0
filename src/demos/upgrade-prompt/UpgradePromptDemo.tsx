import { UpgradePrompt } from "../../components/arsh/components/upgrade-prompt";

export function UpgradePromptDemo() {
  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <UpgradePrompt
        unit="exports"
        plan={{
          name: "Pro",
          price: { monthly: 20, yearly: 16 },
          limit: 2000,
          features: [
            { id: "exports", label: "2,000 exports a month" },
            { id: "domains", label: "Custom domains with SSL" },
            { id: "support", label: "Priority support from the team" },
          ],
          limits: [
            { label: "Exports", value: "2,000 a month" },
            { label: "Domains", value: "Unlimited" },
            { label: "Support", value: "Priority" },
          ],
        }}
      />
    </div>
  );
}
