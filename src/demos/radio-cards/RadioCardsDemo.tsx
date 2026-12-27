import { Building2, Rocket, Users } from "lucide-react";
import { RadioCards } from "../../components/arsh/components/radio-cards";

export function RadioCardsDemo() {
  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-3xl">
        <RadioCards
          defaultValue="team"
          layout="grid"
          options={[
            { value: "personal", label: "Personal", description: "For side projects and experiments.", icon: <Rocket className="size-4" aria-hidden="true" />, meta: "Free" },
            { value: "team", label: "Team", description: "Shared workspaces and roles.", icon: <Users className="size-4" aria-hidden="true" />, meta: "$24 / seat" },
            { value: "company", label: "Company", description: "SSO, audit logs, and support.", icon: <Building2 className="size-4" aria-hidden="true" />, meta: "Contact us" },
          ]}
        />
      </div>
    </div>
  );
}
