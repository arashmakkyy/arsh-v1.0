import { useState } from "react";
import { OtpInput } from "../../components/arsh/blocks/otp-input";

export function OtpInputDemo() {
  const [code, setCode] = useState("");
  return (
    <div className="flex h-full w-full items-start justify-center bg-background p-8">
      <div className="flex w-full max-w-sm flex-col gap-4 rounded-panel border border-border bg-surface p-6">
        <OtpInput
          label="Verification code"
          description="Enter the 6 digit code we sent to your email."
          error={code.length === 6 && code !== "123456" ? "That code is incorrect. Try 123456." : undefined}
          value={code}
          onChange={setCode}
        />
        <p className="text-xs text-muted-foreground" aria-live="polite">
          {code.length === 6 && code === "123456" ? "Code verified." : `${code.length} of 6 digits entered.`}
        </p>
      </div>
    </div>
  );
}
