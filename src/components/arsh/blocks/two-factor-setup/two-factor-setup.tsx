import { useCallback, useEffect, useRef, useState } from "react";
import { Check } from "lucide-react";
import { DEFAULT_BACKUP_CODES, localVerify, totpCode, type TwoFactorSetupProps, type TwoFactorStep } from "./data";
import { btnBase, btnGhost, btnPrimary, cn } from "./parts";
import { BackupPanel, EnabledPanel, ScanPanel, VerifyPanel } from "./steps";
const ORDER: TwoFactorStep[] = ["scan", "verify", "backup", "enabled"];
const PRIMARY_LABEL: Record<TwoFactorStep, string> = {
  scan: "Continue", verify: "Verify", backup: "Turn on", enabled: "Done",
};
export function TwoFactorSetup({
  issuer = "Northwind", account = "maya@northwind.io", secret = "QK7MR2XD5LVNA3WE",
  backupCodes = DEFAULT_BACKUP_CODES, verifyCode, onEnable, onCancel, onDone,
  onStepChange, addedLabel = "Added Oct 27, 2026", authenticatorMark, className,
}: TwoFactorSetupProps) {
  const [step, setStep] = useState<TwoFactorStep>("scan");
  const [digits, setDigits] = useState<string[]>(Array(6).fill(""));
  const [error, setError] = useState("");
  const [enableError, setEnableError] = useState("");
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const [now, setNow] = useState(() => Date.now());
  const [liveCode, setLiveCode] = useState("");
  const inputs = useRef<Array<HTMLInputElement | null>>([]);
  const primaryRef = useRef<HTMLButtonElement>(null);
  const rootRef = useRef<HTMLElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const simulated = !verifyCode;
  const stepIndex = ORDER.indexOf(step);
  const remaining = 30 - (Math.floor(now / 1000) % 30);
  const announce = useCallback((msg: string) => setAnnouncement(msg), []);
  const goTo = useCallback((next: TwoFactorStep) => {
    setStep(next);
    onStepChange?.(next);
  }, [onStepChange]);
  useEffect(() => () => abortRef.current?.abort(), []);
  useEffect(() => {
    if (step !== "verify") return;
    setNow(Date.now());
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [step]);
  useEffect(() => {
    if (!simulated || step !== "verify") return;
    let cancelled = false;
    void totpCode(secret, now).then((code) => { if (!cancelled) setLiveCode(code); });
    return () => { cancelled = true; };
  }, [simulated, step, secret, now]);
  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (step === "verify") {
        const firstEmpty = digits.findIndex((d) => !d);
        inputs.current[firstEmpty === -1 ? 5 : firstEmpty]?.focus();
      } else if (step === "backup" || step === "enabled") {
        if (rootRef.current?.contains(document.activeElement)) primaryRef.current?.focus();
      }
    }, 60);
    return () => window.clearTimeout(timer);
    // Focus moves once per step change, not per digit.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);
  const submitCode = useCallback(async (code: string) => {
    if (code.length !== 6 || busy) return;
    setBusy(true);
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    try {
      const ok = verifyCode ? await verifyCode(code, controller.signal) : await localVerify(secret, code);
      if (controller.signal.aborted) return;
      if (ok) {
        setError("");
        goTo("backup");
        announce(simulated ? "Code verified. Simulated, nothing was sent." : "Code verified.");
      } else {
        setError("That code did not match. Try the newest one.");
        announce("That code did not match");
      }
    } catch {
      if (!controller.signal.aborted) {
        setError("That code could not be checked. Try again.");
        announce("That code could not be checked");
      }
    } finally {
      if (!controller.signal.aborted) setBusy(false);
    }
  }, [busy, verifyCode, secret, simulated, goTo, announce]);
  const setDigit = (index: number, value: string) => {
    const clean = value.replace(/\D/g, "");
    const next = [...digits];
    if (!clean) {
      next[index] = "";
      setDigits(next);
      setError("");
      return;
    }
    clean.slice(0, 6 - index).split("").forEach((d, k) => { next[index + k] = d; });
    setDigits(next);
    setError("");
    inputs.current[Math.min(5, index + clean.length)]?.focus();
    if (next.every(Boolean)) void submitCode(next.join(""));
  };
  const onKey = (index: number, key: string) => {
    if (key === "Backspace" && !digits[index] && index > 0) {
      const next = [...digits];
      next[index - 1] = "";
      setDigits(next);
      inputs.current[index - 1]?.focus();
    } else if (key === "ArrowLeft" && index > 0) inputs.current[index - 1]?.focus();
    else if (key === "ArrowRight" && index < 5) inputs.current[index + 1]?.focus();
    else if (key === "Home") inputs.current[0]?.focus();
    else if (key === "End") inputs.current[5]?.focus();
    else if (key === "Enter") void submitCode(digits.join(""));
  };
  const fillCode = () => {
    if (!liveCode) return;
    setDigits(liveCode.split(""));
    setError("");
    void submitCode(liveCode);
  };
  const turnOn = async () => {
    if (!saved || busy) return;
    setBusy(true);
    setEnableError("");
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    try {
      await onEnable?.(controller.signal);
      if (controller.signal.aborted) return;
      goTo("enabled");
      announce(simulated && !onEnable
        ? "Two-factor authentication is on. Simulated, nothing was saved."
        : "Two-factor authentication is on.");
    } catch {
      if (!controller.signal.aborted) {
        setEnableError("Two-factor could not be turned on. Try again.");
        announce("Two-factor could not be turned on");
      }
    } finally {
      if (!controller.signal.aborted) setBusy(false);
    }
  };
  const primaryDisabled =
    busy ||
    (step === "verify" && digits.some((d) => !d)) ||
    (step === "backup" && !saved);
  const onPrimary = () => {
    if (step === "scan") goTo("verify");
    else if (step === "verify") void submitCode(digits.join(""));
    else if (step === "backup") void turnOn();
    else if (onDone) onDone();
    else {
      setDigits(Array(6).fill(""));
      setSaved(false);
      setError("");
      goTo("scan");
    }
  };
  const panels: Array<{ id: TwoFactorStep; node: React.ReactNode }> = [
    { id: "scan", node: <ScanPanel issuer={issuer} account={account} secret={secret} authenticatorMark={authenticatorMark} announce={announce} /> },
    { id: "verify", node: (
      <VerifyPanel issuer={issuer} account={account} simulated={simulated} code={liveCode}
        remaining={remaining} digits={digits} error={error} inputs={inputs}
        onDigit={setDigit} onKey={onKey} onFill={fillCode} />
    ) },
    { id: "backup", node: <BackupPanel codes={backupCodes} saved={saved} setSaved={setSaved} announce={announce} /> },
    { id: "enabled", node: <EnabledPanel issuer={issuer} addedLabel={addedLabel} codeCount={backupCodes.length} /> },
  ];
  return (
    <section ref={rootRef} aria-label="Two-factor authentication"
      className={cn(
        "@container relative flex w-full max-w-[544px] flex-col rounded-[20px] border border-[var(--border)] bg-surface text-[13px] leading-[18.85px] tracking-[-0.005em] text-foreground [--tfs-dir:1] [[dir=rtl]_&]:[--tfs-dir:-1]",
        className,
      )}>
      <header className="grid gap-3 px-5 pt-5">
        <div className="flex h-6 items-center gap-3">
          <h2 className="min-w-0 flex-1 truncate font-[family-name:var(--font-display)] text-[15px] font-medium leading-[16.5px] tracking-[-0.03em]">
            Two-factor authentication
          </h2>
          {step === "enabled" ? (
            <span className="flex shrink-0 items-center gap-1 text-[12px] font-medium leading-4 text-[var(--success)]">
              <Check className="size-3.5" strokeWidth={2.2} aria-hidden />On
            </span>
          ) : (
            <span className="shrink-0 text-[12px] leading-4 text-muted">
              <bdi dir="ltr">Step <span className="inline-block w-[7.9px] text-center tabular-nums">{stepIndex + 1}</span> of <span className="inline-block w-[7.9px] text-center tabular-nums">3</span></bdi>
            </span>
          )}
        </div>
        <div aria-hidden className="grid grid-cols-3 gap-1">
          {[0, 1, 2].map((i) => (
            <span key={i} className="h-1 overflow-hidden rounded-[2px] bg-surface-muted">
              <span className={cn(
                "block h-full rounded-[2px] transition-[width] duration-[240ms] ease-out",
                step === "enabled" ? "bg-[var(--success)]" : "bg-[var(--accent)] dark:bg-[color:oklch(from_var(--accent)_calc(l_+_0.17)_c_h)]",
              )} style={{ width: step === "enabled" || i <= stepIndex ? "100%" : "0%" }} />
            </span>
          ))}
        </div>
      </header>
      <div className="grid p-5">
        {panels.map((panel, i) => {
          const active = panel.id === step;
          const offset = active ? 0 : i < stepIndex ? -5 : 5;
          return (
            <div key={panel.id}
              inert={!active}
              aria-hidden={!active}
              className={cn(
                "[grid-area:1/1] transition-[opacity,transform,visibility] duration-[240ms] ease-out motion-reduce:transition-[opacity,visibility]",
                !active && "pointer-events-none",
              )}
              style={{
                opacity: active ? 1 : 0, visibility: active ? "visible" : "hidden",
                transform: `translateX(calc(var(--tfs-dir) * ${offset}px))`,
                transitionDuration: active ? "240ms" : "100ms",
              }}>
              {panel.node}
            </div>
          );
        })}
      </div>
      <footer className="flex items-center gap-3 border-t border-[var(--border-subtle)] px-5 py-4">
        <div className="-ms-3 flex min-w-0 flex-1 items-center">
          {step === "scan" && onCancel && (
            <button type="button" className={cn(btnBase, btnGhost)} onClick={onCancel}>Cancel</button>
          )}
          {step === "verify" && (
            <button type="button" className={cn(btnBase, btnGhost)} onClick={() => goTo("scan")}>Back</button>
          )}
          {step === "backup" && enableError && (
            <p role="alert" className="ps-3 text-[12px] leading-4 text-[var(--danger)]">{enableError}</p>
          )}
        </div>
        <button ref={primaryRef} type="button" disabled={primaryDisabled}
          className={cn(btnBase, btnPrimary)} onClick={onPrimary}>
          {PRIMARY_LABEL[step]}
        </button>
      </footer>
      <span role="status" className="sr-only">{announcement}</span>
    </section>
  );
}
