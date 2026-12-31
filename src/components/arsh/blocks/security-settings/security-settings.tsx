import { useRef, useState } from "react";
import { cn } from "./cn";
import {
  DEFAULT_ACCOUNT, DEFAULT_BACKUP_CODES, DEFAULT_SESSIONS, DEFAULT_SETUP_KEY,
  type SecuritySession, type SecuritySettingsProps,
} from "./data";
import { PasswordSection } from "./password";
import { Sessions } from "./sessions";
import { TwoFactor, type TwoFactorState } from "./two-factor";

export function SecuritySettings({
  account = DEFAULT_ACCOUNT,
  setupKey = DEFAULT_SETUP_KEY,
  backupCodes = DEFAULT_BACKUP_CODES,
  initialSessions = DEFAULT_SESSIONS,
  lastChanged = "March 4, 2026",
  className,
  onVerifyCode,
  onUpdatePassword,
  onRevokeSession,
  onSignOutOthers,
  onTwoFactorChange,
}: SecuritySettingsProps) {
  const [twoFactor, setTwoFactorState] = useState<TwoFactorState>("off");
  const [sessions, setSessions] = useState<SecuritySession[]>(initialSessions);
  const [live, setLive] = useState("");
  const liveTimer = useRef<number | undefined>(undefined);

  const announce = (msg: string) => {
    window.clearTimeout(liveTimer.current);
    setLive("");
    liveTimer.current = window.setTimeout(() => setLive(msg), 40);
  };
  const setTwoFactor = (s: TwoFactorState) => {
    setTwoFactorState(s);
    if (s === "on") onTwoFactorChange?.(true);
    if (s === "off" && twoFactor === "on") onTwoFactorChange?.(false);
  };

  return (
    <section aria-label="Security"
      className={cn("@container h-full w-full bg-surface text-[13px] leading-[18.2px] tracking-[-0.01em] text-foreground", className)}>
      <header className="px-5 pb-4 pt-4 @max-[560px]:px-4 @max-[560px]:pb-3.5 @max-[560px]:pt-3.5">
        <h2 className="text-[15px] font-medium leading-[16.5px] tracking-[-0.01em] text-foreground">Security</h2>
        <p className="mt-[2px] text-[13px] leading-[18.2px] text-secondary">
          <bdi dir="ltr">{account}</bdi>
        </p>
      </header>
      <TwoFactor state={twoFactor} setState={setTwoFactor} account={account}
        setupKey={setupKey} backupCodes={backupCodes} onVerifyCode={onVerifyCode} announce={announce} />
      <PasswordSection lastChanged={lastChanged} announce={announce}
        onUpdate={async (current, next, signOutOthers) => {
          await onUpdatePassword?.(current, next, signOutOthers);
          if (signOutOthers) setSessions((s) => s.filter((x) => x.current));
        }} />
      <Sessions sessions={sessions} setSessions={setSessions}
        onRevoke={onRevokeSession} onSignOutOthers={onSignOutOthers} announce={announce} />
      <p aria-live="polite" className="sr-only">{live}</p>
    </section>
  );
}
