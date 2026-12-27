import { SignupForm, type SignupDetails } from "../../components/arsh/blocks/signup-form";

export function SignupFormDemo() {
  async function handleSubmit(_details: SignupDetails) {
    await new Promise((resolve) => setTimeout(resolve, 900));
  }
  return (
    <div className="flex h-full w-full items-start justify-center overflow-auto bg-background p-6">
      <div className="w-full max-w-md overflow-hidden rounded-panel border border-border bg-surface">
        <SignupForm
          onSubmit={handleSubmit}
          demoAccount={{ name: "Jasmine Brooks", email: "jasmine@northwind.studio" }}
        />
      </div>
    </div>
  );
}
