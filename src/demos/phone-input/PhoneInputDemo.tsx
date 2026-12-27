import { PhoneInput } from "../../components/arsh/components/phone-input";

export function PhoneInputDemo() {
  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-md">
        <PhoneInput label="Phone number" defaultCountry="US" description="We will only text you about security alerts." />
      </div>
    </div>
  );
}
