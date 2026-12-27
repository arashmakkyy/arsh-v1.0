import { PasswordStrength } from "../../components/arsh/components/password-strength";

export function PasswordStrengthDemo() {
  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-md">
        <PasswordStrength label="Password" defaultValue="Arsh-2.0-Release!" />
      </div>
    </div>
  );
}
