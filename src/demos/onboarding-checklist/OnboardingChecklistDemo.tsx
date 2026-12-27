import { OnboardingChecklist } from "../../components/arsh/components/onboarding-checklist";

export function OnboardingChecklistDemo() {
  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-md">
        <OnboardingChecklist
          title="Set up your workspace"
          defaultCompleted={["invite"]}
          steps={[
            { id: "profile", title: "Complete your profile", description: "Add your name and avatar so teammates recognize you." },
            { id: "invite", title: "Invite a teammate", description: "Share the workspace with someone you work with." },
            {
              id: "project",
              title: "Create your first project",
              description: "Start from a template or an empty project.",
              actionLabel: "Create project",
              onAction: async () => {
                await new Promise((resolve) => window.setTimeout(resolve, 500));
              },
            },
            { id: "theme", title: "Pick a theme", description: "Choose an accent and light or dark mode." },
          ]}
        />
      </div>
    </div>
  );
}
