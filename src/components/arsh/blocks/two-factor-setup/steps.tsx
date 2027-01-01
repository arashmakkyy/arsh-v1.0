import type { ReactNode, RefObject } from "react";
import { Check, KeyRound } from "lucide-react";
import { GoogleAuthenticatorMark, OnePasswordLogo } from "./brand-icons";
import { groupedSecret, otpauthUri } from "./data";
import { btnBase, btnOutline, CopyGlyph, Glyph, IssuerMark, QrSvg, StepHead, cn, useCopy } from "./parts";

export function ScanPanel({ issuer, account, secret, authenticatorMark, announce }: {
  issuer: string; account: string; secret: string;
  authenticatorMark?: ReactNode; announce: (msg: string) => void;
}) {
  const [copyState, copy] = useCopy();
  return (
    <div className="grid grid-cols-[168px_minmax(0,1fr)] gap-x-5 gap-y-4 @max-[460px]:grid-cols-[112px_minmax(0,1fr)]">
      <div className="grid size-[168px] place-items-center rounded-[14px] border border-[var(--border-subtle)] bg-[var(--neutral-0)] p-3 text-[oklch(15%_0_0)] @max-[460px]:size-[112px] @max-[460px]:p-2">
        <QrSvg value={otpauthUri(issuer, account, secret)}
          label={`QR code that adds ${issuer} for ${account} to an authenticator app`}
          className="size-[142px] @max-[460px]:size-[94px]" />
      </div>
      <div className="flex min-w-0 flex-col">
        <StepHead title="Scan the QR code" desc={`Add ${issuer} in your authenticator app.`} />
        <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-[12px] leading-4 text-secondary @max-[460px]:hidden">
          <span className="flex items-center gap-2">
            {authenticatorMark ?? <GoogleAuthenticatorMark size={16} />}
            Google Authenticator
          </span>
          <span className="flex items-center gap-2"><OnePasswordLogo size={16} />1Password</span>
        </div>
        <div className="mt-auto grid gap-2 pt-4 @max-[460px]:hidden">
          <span className="text-[12px] leading-4 text-muted">Can&rsquo;t scan it? Enter this key</span>
          <KeyBox secret={secret} copyState={copyState} copy={copy} announce={announce} />
        </div>
      </div>
      <div className="col-span-2 hidden flex-wrap gap-x-4 gap-y-2 text-[12px] leading-4 text-secondary @max-[460px]:flex">
        <span className="flex items-center gap-2">
          {authenticatorMark ?? <GoogleAuthenticatorMark size={16} />}
          Google Authenticator
        </span>
        <span className="flex items-center gap-2"><OnePasswordLogo size={16} />1Password</span>
      </div>
      <div className="col-span-2 hidden gap-2 @max-[460px]:grid">
        <span className="text-[12px] leading-4 text-muted">Can&rsquo;t scan it? Enter this key</span>
        <KeyBox secret={secret} copyState={copyState} copy={copy} announce={announce} />
      </div>
    </div>
  );
}

function KeyBox({ secret, copyState, copy, announce }: {
  secret: string; copyState: string;
  copy: (text: string) => Promise<boolean>; announce: (msg: string) => void;
}) {
  return (
    <div className="flex h-11 items-center justify-between gap-2 rounded-[12px] border border-[var(--border)] bg-surface ps-3 pe-1">
      <code dir="ltr" className="select-all font-[family-name:var(--font-mono)] text-[13px] leading-[18.85px] tracking-[0.04em] text-foreground">
        {groupedSecret(secret)}
      </code>
      <button type="button" aria-label="Copy setup key"
        className="grid size-8 shrink-0 place-items-center rounded-[13px] border border-transparent text-secondary transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-[var(--focus-outline)]"
        onClick={async () => { if (await copy(secret)) announce("Setup key copied"); }}>
        <CopyGlyph copied={copyState === "copied"} />
      </button>
    </div>
  );
}

export function VerifyPanel(props: {
  issuer: string; account: string; simulated: boolean;
  code: string; remaining: number; digits: string[]; error: string;
  inputs: RefObject<Array<HTMLInputElement | null>>;
  onDigit: (index: number, value: string) => void;
  onKey: (index: number, key: string) => void;
  onFill: () => void;
}) {
  const { issuer, account, simulated, code, remaining, digits, error, inputs } = props;
  const ring = 2 * Math.PI * 6.25;
  return (
    <div className="grid gap-4">
      <StepHead title="Enter the 6-digit code"
        desc={`Enter the ${issuer} code. It changes every 30 seconds.`} />
      {simulated && (
        <button type="button" onClick={props.onFill}
          aria-label={`Simulated authenticator: fill in the current code for ${issuer}`}
          className="grid h-[54px] grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-4 rounded-[14px] border border-[var(--border-subtle)] bg-surface px-3 text-start transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-[var(--focus-outline)]">
          <span className="flex min-w-0 items-center gap-3">
            <IssuerMark label={issuer} className="size-7 shrink-0 text-foreground" />
            <span className="grid min-w-0">
              <span className="truncate text-[13px] font-medium leading-5 text-foreground"><bdi dir="auto">{issuer}</bdi></span>
              <span className="truncate text-[12px] font-medium leading-4 text-muted"><bdi dir="ltr">{account}</bdi></span>
            </span>
          </span>
          <span dir="ltr" className="font-[family-name:var(--font-mono)] text-[14px] font-medium leading-[20.3px] tracking-[0.06em] text-[var(--accent)] dark:text-[color:oklch(from_var(--accent)_calc(l_+_0.17)_c_h)]">
            {code ? `${code.slice(0, 3)} ${code.slice(3)}` : "--- ---"}
          </span>
          <span className="flex items-center gap-2 text-[12px] font-medium leading-[17.4px] text-muted">
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden className="-rotate-90">
              <circle cx="8" cy="8" r="6.25" fill="none" strokeWidth="1.8" className="stroke-[var(--border)]" />
              <circle cx="8" cy="8" r="6.25" fill="none" strokeWidth="1.8" strokeLinecap="round"
                strokeDasharray={ring} strokeDashoffset={ring * (1 - remaining / 30)}
                className="stroke-[var(--accent)] transition-[stroke-dashoffset] duration-1000 ease-linear dark:stroke-[color:oklch(from_var(--accent)_calc(l_+_0.17)_c_h)]" />
            </svg>
            <span dir="ltr" className="w-6">{remaining}s</span>
          </span>
        </button>
      )}
      <div className="flex items-center gap-2" dir="ltr" role="group" aria-label="6-digit code">
        {digits.map((digit, i) => (
          <span key={i} className="contents">
            {i === 3 && <span aria-hidden className="h-[2px] w-3 shrink-0 rounded-[1px] bg-[var(--border-strong)]" />}
            <span className={cn(
              "relative grid size-[52px] shrink-0 place-items-center rounded-[12px] border bg-surface transition-colors @max-[460px]:h-[52px] @max-[460px]:w-auto @max-[460px]:flex-1",
              error ? "border-[var(--danger)] bg-[color:color-mix(in_oklab,var(--danger)_4%,var(--surface))] focus-within:ring-2 focus-within:ring-[color:color-mix(in_oklab,var(--danger)_25%,transparent)]"
                : "border-[var(--border)] focus-within:border-[var(--accent)] focus-within:ring-2 focus-within:ring-[color:color-mix(in_oklab,var(--accent)_25%,transparent)]",
            )}>
              <input
                ref={(el) => { inputs.current[i] = el; }}
                value={digit}
                aria-label={`Digit ${i + 1} of 6`}
                aria-invalid={error ? true : undefined}
                inputMode="numeric"
                autoComplete={i === 0 ? "one-time-code" : "off"}
                className="absolute inset-0 size-full cursor-text bg-transparent text-center text-transparent caret-transparent outline-none"
                onChange={(e) => props.onDigit(i, e.target.value)}
                onKeyDown={(e) => props.onKey(i, e.key)}
                onFocus={(e) => e.target.select()}
              />
              <span aria-hidden className="pointer-events-none text-[14px] font-medium leading-[14px] text-foreground">
                {digit}
              </span>
            </span>
          </span>
        ))}
      </div>
      <div className="flex h-5 items-start" aria-live="off">
        {error ? (
          <p role="alert" className="flex items-center gap-2 text-[12px] leading-4 text-[var(--danger)]">
            <Glyph name="alert" className="size-4 shrink-0" />
            <span className="truncate">{error}</span>
          </p>
        ) : simulated ? (
          <p className="text-[12px] leading-4 text-muted">Tap the demo code to fill it in.</p>
        ) : null}
      </div>
    </div>
  );
}

export function BackupPanel({ codes, saved, setSaved, announce }: {
  codes: string[]; saved: boolean;
  setSaved: (value: boolean) => void; announce: (msg: string) => void;
}) {
  const [copyState, copy] = useCopy();
  const download = () => {
    const blob = new Blob([codes.join("\n") + "\n"], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "backup-codes.txt";
    anchor.click();
    URL.revokeObjectURL(url);
    announce("Backup codes downloaded");
  };
  return (
    <div className="grid gap-4">
      <StepHead title="Save your backup codes" desc="Each code works once if you lose your phone." />
      <ol aria-label="Backup codes" dir="ltr"
        className="grid grid-cols-4 gap-x-4 gap-y-2 rounded-[14px] border border-[var(--border-subtle)] bg-surface-muted p-4 @max-[460px]:grid-cols-2 @max-[460px]:gap-y-[6px] @max-[460px]:p-3">
        {codes.map((code) => (
          <li key={code} className="font-[family-name:var(--font-mono)] text-[13px] leading-5 text-foreground">{code}</li>
        ))}
      </ol>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <span className="-ms-[5px] flex items-center">
          <button type="button" role="checkbox" aria-checked={saved}
            aria-label="I saved my backup codes"
            onClick={() => setSaved(!saved)}
            className="grid size-[38px] shrink-0 place-items-center justify-start ps-[5px] rounded-[14px] focus-visible:outline-2 focus-visible:outline-[var(--focus-outline)]">
            <span aria-hidden className={cn(
              "grid size-[18px] place-items-center rounded-[5px] border transition-colors",
              saved ? "border-[var(--accent)] bg-[var(--accent)] text-white dark:border-[color:oklch(from_var(--accent)_calc(l_+_0.17)_c_h)] dark:bg-[color:oklch(from_var(--accent)_calc(l_+_0.17)_c_h)]"
                : "border-[var(--border-strong)] bg-surface text-transparent",
            )}>
              <Check className="size-[13px]" strokeWidth={2.4} aria-hidden />
            </span>
          </button>
          <button type="button" tabIndex={-1} aria-hidden onClick={() => setSaved(!saved)}
            className="ps-1 text-[13px] font-medium leading-[18.85px] text-foreground">
            I saved my backup codes
          </button>
        </span>
        <span className="ms-auto flex items-center gap-2">
          <button type="button" className={cn(btnBase, btnOutline)} onClick={download}>
            <Glyph name="download" className="size-4" />Download
          </button>
          <button type="button" aria-label="Copy" className={cn(btnBase, btnOutline)}
            onClick={async () => { if (await copy(codes.join("\n"))) announce("Backup codes copied"); }}>
            <CopyGlyph copied={copyState === "copied"} />
            <span className="relative">
              <span className={copyState === "idle" ? undefined : "invisible"}>Copy</span>
              <span aria-hidden className={cn("absolute inset-0", copyState === "copied" ? undefined : "invisible")}>Copied</span>
              <span aria-hidden className={cn("absolute inset-0", copyState === "failed" ? undefined : "invisible")}>Failed</span>
            </span>
          </button>
        </span>
      </div>
    </div>
  );
}

export function EnabledPanel({ issuer, addedLabel, codeCount }: {
  issuer: string; addedLabel: string; codeCount: number;
}) {
  return (
    <div className="grid gap-4">
      <div className="flex items-start gap-4">
        <svg viewBox="0 0 40 40" aria-hidden className="size-10 shrink-0 text-[var(--success)]">
          <circle cx="20" cy="20" r="18.5" fill="none" stroke="currentColor" strokeOpacity="0.28" strokeWidth="1.6" />
          <path d="M13 20.5 17.5 25 27 15" fill="none" stroke="currentColor" strokeWidth="2"
            strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <div className="min-w-0 pt-[1.4px]">
          <h3 className="font-[family-name:var(--font-display)] text-[13px] font-medium leading-[14.3px] tracking-[-0.03em] text-foreground">
            Two-factor authentication is on
          </h3>
          <p className="mt-[4px] text-[13px] leading-[18.85px] text-secondary">
            <bdi dir="auto">{issuer}</bdi> will ask for a code when you sign in on a new device.
          </p>
        </div>
      </div>
      <ul className="grid border-t border-[var(--border-subtle)]">
        <li className="flex h-12 items-center gap-3 border-b border-[var(--border-subtle)] text-secondary">
          <Glyph name="phone" className="size-4 shrink-0" />
          <span className="min-w-0 flex-1 truncate text-[13px] leading-[18.85px] text-foreground">Authenticator app</span>
          <span className="shrink-0 text-[12px] leading-5 text-muted"><bdi dir="auto">{addedLabel}</bdi></span>
        </li>
        <li className="flex h-12 items-center gap-3 text-secondary">
          <KeyRound className="size-4 shrink-0" strokeWidth={1.6} aria-hidden />
          <span className="min-w-0 flex-1 truncate text-[13px] leading-[18.85px] text-foreground">Backup codes</span>
          <span className="shrink-0 text-[12px] leading-5 text-muted">
            <bdi dir="ltr">{codeCount} of {codeCount} unused</bdi>
          </span>
        </li>
      </ul>
    </div>
  );
}
