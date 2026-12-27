import { CreditCard, Settings, User } from "lucide-react";
import { UserMenu } from "../../components/arsh/components/user-menu";

export function UserMenuDemo() {
  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-3xl">
        <div className="flex min-h-72 justify-center rounded-surface border border-border bg-surface p-8 shadow-resting">
          <UserMenu
            user={{ name: "Emma Collins", email: "emma@example.com", plan: "Pro plan", avatarSrc: "/media/people/emma-collins.svg" }}
            showName
            items={[
              { label: "Profile", icon: <User className="size-4" aria-hidden="true" /> },
              { label: "Billing", icon: <CreditCard className="size-4" aria-hidden="true" /> },
              { label: "Settings", icon: <Settings className="size-4" aria-hidden="true" /> },
            ]}
          />
        </div>
      </div>
    </div>
  );
}
