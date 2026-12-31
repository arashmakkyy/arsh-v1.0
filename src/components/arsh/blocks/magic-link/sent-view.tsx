import { ArrowLeft, CircleAlert, CircleCheck } from "lucide-react";
import { cn } from "./cn";
import { Envelope } from "./envelope";
import { GmailClassicLogo, OutlookLogo } from "./brand-icons";
import { SecondaryButton, TextButton } from "./parts";
import type { MagicLinkState } from "./use-magic-link";

export function SentView({ state }: { state: MagicLinkState }) {
  const {
    labels, sender, mailApps, expiresInMinutes, sentEmail, sendCount,
    secondsLeft, resendState, headingRef, resend, backToForm, openMail, count,
  } = state;
  void secondsLeft;
  return (
    <>
      <div className="py-[23px] text-center">
        <Envelope playKey={sendCount} />
        <h2
          ref={headingRef}
          tabIndex={-1}
          className="mt-[18px] text-[20px] leading-[22px] font-medium tracking-[-0.3px] outline-none"
        >
          {labels.inboxTitle}
        </h2>
        <p className="mt-1 text-secondary">{labels.inboxSubtitle}</p>
        <p dir="ltr" title={sentEmail} className="truncate font-medium">{sentEmail}</p>
        <p className="mt-1 truncate text-xs leading-[17.4px] text-muted">
          {labels.from} <bdi dir="ltr">{sender}</bdi> · {labels.expiresIn(expiresInMinutes)}
        </p>
        {mailApps.length > 0 && (
          <div className={cn("mt-5 grid gap-2 text-start", mailApps.length > 1 ? "grid-cols-2" : "grid-cols-1")}>
            {mailApps.map((app) => (
              <SecondaryButton key={app} onClick={() => openMail(app)}>
                {app === "gmail" ? <GmailClassicLogo size={16} className="shrink-0" /> : <span className="block h-3 w-4 shrink-0 overflow-hidden"><OutlookLogo size={16} className="-mt-[2px] block" /></span>}
                <span className="truncate">{app === "gmail" ? labels.openGmail : labels.openOutlook}</span>
              </SecondaryButton>
            ))}
          </div>
        )}
      </div>
      <footer className="mt-5 flex items-center justify-center gap-1 border-t border-border pt-4">
        <TextButton onClick={backToForm}>
          <ArrowLeft size={14} strokeWidth={1.5} aria-hidden="true" className="rtl:-scale-x-100" />
          {labels.changeEmail}
        </TextButton>
        <TextButton
          onClick={resend}
          aria-disabled={resendState === "counting" || resendState === "sending"}
          aria-busy={resendState === "sending"}
          className={resendState === "counting" ? "cursor-default text-muted hover:bg-transparent hover:text-muted" : undefined}
        >
          {resendState === "counting" && (
            <span className="inline-flex items-baseline gap-[6px]">
              {labels.resendIn}
              <span className="inline-block w-[27px] text-start tabular-nums">{count}</span>
            </span>
          )}
          {resendState === "ready" && labels.resend}
          {resendState === "sending" && labels.resending}
          {resendState === "sent" && (
            <span className="inline-flex items-center gap-1.5">
              <CircleCheck size={14} strokeWidth={1.5} aria-hidden="true" />
              {labels.resent}
            </span>
          )}
          {resendState === "error" && (
            <span className="inline-flex items-center gap-1.5">
              <CircleAlert size={14} strokeWidth={1.5} aria-hidden="true" />
              {labels.retryResend}
            </span>
          )}
        </TextButton>
      </footer>
    </>
  );
}
