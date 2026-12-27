import { SignaturePad } from "../../components/arsh/components/signature-pad";

export function SignaturePadDemo() {
  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-3xl">
        <div className="rounded-surface border border-border bg-surface p-5 shadow-resting">
          <SignaturePad signer="Emma Collins" hint="Sign here" />
        </div>
      </div>
    </div>
  );
}
