import { PasswordField } from "../../components/arsh/components/password-field";

export function PasswordFieldDemo() {
  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-md">
        <PasswordField label="Password" defaultValue="correct-horse" description="Use at least 12 characters." />
      </div>
    </div>
  );
}
