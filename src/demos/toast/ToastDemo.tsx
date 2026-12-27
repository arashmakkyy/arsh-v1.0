import { Toast } from "../../components/arsh/components/toast";

export function ToastDemo() {
  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-md">
        <div className="grid gap-4">
          <Toast title="Changes saved" description="Your workspace settings are up to date." />
          <Toast title="Invitation sent" description="Emma will receive an email shortly." duration={Infinity} />
        </div>
      </div>
    </div>
  );
}
