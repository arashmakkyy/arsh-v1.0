import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "./cn";
import { DEMO_CODE } from "./data";
import { motionTokens, pickTransition } from "./motion";
import { Glyph, type GlyphName } from "./glyphs";
import { btnBase, btnGhost, btnOutline, btnPrimary, CopyButton, QrCode, SectionHead } from "./parts";

export type TwoFactorState = "off" | "scan" | "verify" | "backup" | "on";

const STEPS: Array<{ id: TwoFactorState; label: string; icon: GlyphName }> = [
  { id: "scan", label: "Scan", icon: "qr" },
  { id: "verify", label: "Verify", icon: "shield" },
  { id: "backup", label: "Save codes", icon: "download" },
];

export function TwoFactor({ state, setState, account, setupKey, backupCodes, onVerifyCode, announce }: {
  state: TwoFactorState;
  setState: (s: TwoFactorState) => void;
  account: string;
  setupKey: string;
  backupCodes: string[];
  onVerifyCode?: (code: string) => boolean | Promise<boolean>;
  announce: (msg: string) => void;
}) {
  const reduced = useReducedMotion();
  const [digits, setDigits] = useState<string[]>(Array(6).fill(""));
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const inputs = useRef<Array<HTMLInputElement | null>>([]);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const stepIndex = STEPS.findIndex((s) => s.id === state);

  useEffect(() => {
    if (state === "verify") inputs.current[0]?.focus();
    if (state === "scan") cancelRef.current?.focus();
  }, [state]);

  const verify = async (code: string) => {
    const ok = onVerifyCode ? await onVerifyCode(code) : code === DEMO_CODE;
    if (ok) {
      setError("");
      setState("backup");
      announce("Code accepted. Save your backup codes to finish");
    } else {
      setError("That code doesn't match. Check your authenticator app and try again.");
      announce("That code doesn't match");
    }
  };

  const setDigit = (i: number, value: string) => {
    const clean = value.replace(/\D/g, "");
    if (!clean) {
      const next = [...digits]; next[i] = ""; setDigits(next); return;
    }
    const next = [...digits];
    clean.slice(0, 6 - i).split("").forEach((d, k) => { next[i + k] = d; });
    setDigits(next);
    inputs.current[Math.min(5, i + clean.length)]?.focus();
    if (next.every(Boolean)) void verify(next.join(""));
  };

  const download = () => {
    const blob = new Blob([backupCodes.join("\n") + "\n"], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "backup-codes.txt"; a.click();
    URL.revokeObjectURL(url);
    setSaved(true);
  };

  return (
    <section aria-label="Two-factor authentication" className="border-t border-border px-5 py-4 @max-[560px]:px-4 @max-[560px]:py-3.5">
      <SectionHead icon={<Glyph name="shield" />} title="Two-factor authentication"
        desc="Require an authenticator code on new devices.">
        <div className="flex h-8 items-center gap-3">
          <span className="text-[13px] leading-[18.2px] text-foreground">
            {state === "off" ? "Off" : state === "on" ? "On" : "Setting up"}
          </span>
          {state === "off" && (
            <button type="button" className={cn(btnBase, btnPrimary)}
              onClick={() => { setState("scan"); announce("Scan the code with your authenticator app to continue"); }}>
              Enable
            </button>
          )}
          {state === "on" && (
            <button type="button" className={cn(btnBase, btnOutline)}
              onClick={() => { setState("off"); setDigits(Array(6).fill("")); setSaved(false); announce("Two-factor authentication turned off"); }}>
              Disable
            </button>
          )}
          {(state === "scan" || state === "verify") && (
            <button type="button" ref={cancelRef} className={cn(btnBase, btnGhost)}
              onClick={() => { setState("off"); setDigits(Array(6).fill("")); setError(""); announce("Two-factor setup cancelled"); }}>
              Cancel
            </button>
          )}
        </div>
      </SectionHead>

      {stepIndex >= 0 && (
        <>
          <ol aria-label="Setup progress" className="mt-4 flex flex-wrap gap-1 pb-4">
            {STEPS.map((step, i) => {
              const done = i < stepIndex;
              const active = i === stepIndex;
              return (
                <li key={step.id} aria-current={active ? "step" : undefined}
                  className={cn("relative flex h-7 items-center gap-2 rounded-full ps-1.5 pe-3 text-[13px] leading-[18.2px]",
                    active ? "text-foreground" : done ? "text-secondary" : "text-muted")}>
                  {active && (
                    <motion.span layoutId="security-step-marker" aria-hidden
                      className="absolute inset-0 rounded-full bg-surface-muted"
                      transition={pickTransition(reduced, motionTokens.spring.responsive)} />
                  )}
                  <span aria-hidden className={cn("relative grid size-5 shrink-0 place-items-center rounded-full border",
                    done ? "border-accent bg-accent text-accent-foreground"
                      : active ? "border-[var(--accent)] text-foreground" : "border-border-strong text-muted")}>
                    <Glyph name={done ? "check" : step.icon} className="size-4" />
                  </span>
                  <span className="relative">{step.label}{done && <span className="sr-only">, done</span>}</span>
                </li>
              );
            })}
          </ol>

          {state === "scan" && (
            <div className="flex gap-[18px] @max-[560px]:flex-col">
              <QrCode />
              <div className="min-w-0 flex-1">
                <p className="text-[13px] font-medium leading-[18.2px] text-foreground">Scan with your authenticator app</p>
                <p className="mt-[4px] text-[13px] leading-[18.2px] text-secondary">
                  1Password, Authy, and Google Authenticator all work. It adds Fieldnote for <bdi dir="ltr">{account}</bdi>.
                </p>
                <p className="mt-4 text-[12px] leading-[16.8px] text-muted">Can’t scan it? Enter this setup key</p>
                <div className="mt-1 flex flex-wrap items-center gap-2">
                  <code dir="ltr" className="inline-flex h-8 items-center rounded-[8px] bg-surface-muted px-3 font-[family-name:var(--font-mono)] text-[13px] leading-[18.2px] text-foreground">
                    {setupKey}
                  </code>
                  <CopyButton text={setupKey.replace(/\s/g, "")} label="Copy key" />
                </div>
                <button type="button" className={cn(btnBase, btnPrimary, "mt-4")}
                  onClick={() => setState("verify")}>Continue</button>
              </div>
            </div>
          )}

          {state === "verify" && (
            <div>
              <p id="security-otp-label" className="text-[13px] font-medium leading-[18.2px] text-foreground">
                Enter the 6-digit code from your app
              </p>
              <div className="mt-2 flex gap-2" dir="ltr">
                {digits.map((d, i) => (
                  <input key={i} ref={(el) => { inputs.current[i] = el; }} value={d}
                    aria-label={`Enter the 6-digit code from your app, digit ${i + 1} of 6`}
                    inputMode="numeric" autoComplete={i === 0 ? "one-time-code" : "off"}
                    className={cn("h-12 w-[42px] min-w-0 flex-1 rounded-[14px] border bg-surface text-center text-[17px] leading-[23.8px] text-foreground outline-none transition-colors focus:border-foreground @min-[400px]:flex-none",
                      error ? "border-danger" : "border-border")}
                    onChange={(e) => setDigit(i, e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Backspace" && !digits[i] && i > 0) inputs.current[i - 1]?.focus();
                      if (e.key === "ArrowLeft" && i > 0) inputs.current[i - 1]?.focus();
                      if (e.key === "ArrowRight" && i < 5) inputs.current[i + 1]?.focus();
                    }} />
                ))}
              </div>
              <p className="mt-2 text-[12px] leading-[16.8px] text-muted">
                <bdi dir="ltr">Demo code: {DEMO_CODE}. Codes refresh every 30 seconds.</bdi>
              </p>
              {error && <p role="alert" className="mt-2 text-[12px] leading-[16.8px] text-danger">{error}</p>}
              <div className="mt-4 flex items-center gap-2">
                <button type="button" className={cn(btnBase, btnGhost)} onClick={() => setState("scan")}>Back</button>
                <button type="button" className={cn(btnBase, btnPrimary)}
                  onClick={() => void verify(digits.join(""))}>Verify</button>
              </div>
            </div>
          )}

          {state === "backup" && (
            <div>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
                <div className="min-w-[240px] flex-1">
                  <h4 className="text-[13px] font-medium leading-[14.3px] text-foreground">Save your backup codes</h4>
                  <p className="mt-1 text-[13px] leading-[18.2px] text-secondary">
                    Each code signs you in once if you lose your phone. This is the only time they are shown.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <CopyButton text={backupCodes.join("\n")} label="Copy codes" onCopied={() => setSaved(true)} />
                  <button type="button" className={cn(btnBase, btnOutline)} onClick={download}>
                    <Glyph name="download" className="size-4" /> Download
                  </button>
                </div>
              </div>
              <ol aria-label="Backup codes" dir="ltr"
                className="mt-4 grid grid-cols-5 gap-x-4 gap-y-2 rounded-[10px] bg-surface-muted @max-[640px]:grid-cols-2">
                {backupCodes.map((code) => (
                  <li key={code} className="font-[family-name:var(--font-mono)] text-[13px] leading-[24px] text-foreground">{code}</li>
                ))}
              </ol>
              <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-3">
                <p className="min-w-[200px] flex-1 text-[13px] leading-[18.2px] text-secondary">
                  Copy or download the codes to finish
                </p>
                <button type="button" disabled={!saved} className={cn(btnBase, btnPrimary)}
                  onClick={() => { setState("on"); announce("Two-factor authentication is on"); }}>
                  Finish setup
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </section>
  );
}
