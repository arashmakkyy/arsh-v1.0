import { motion } from "motion/react";
import { CircleAlert } from "lucide-react";
import { GitHubLogo, GoogleLogo } from "./brand-icons";
import { cn } from "./cn";
import { Divider, PrimaryButton, SecondaryButton } from "./parts";
import { SentView } from "./sent-view";
import type { MagicLinkProps } from "./types";
import { useMagicLink } from "./use-magic-link";

export function MagicLink(props: MagicLinkProps) {
  const state = useMagicLink(props);
  const {
    labels, appName, emailLabel, providers, termsHref, privacyHref, className,
    step, email, setEmail, message, setMessage, sending, providerBusy,
    announce, inputRef, hintConfirmedRef, inputId, messageId,
    submit, providerSignIn, reduced,
  } = state;
  const viewMotion = (active: boolean) => ({
    initial: false as const,
    animate: active
      ? { opacity: 1, y: 0, transition: { duration: reduced ? 0.05 : 0.2, delay: reduced ? 0 : 0.08, ease: [0.22, 1, 0.36, 1] as const } }
      : { opacity: 0, y: reduced ? 0 : 4, transition: { duration: reduced ? 0.05 : 0.1 } },
  });
  return (
    <div className={cn("grid w-full place-items-center font-[family-name:var(--font-body)]", className)}>
      <section
        aria-label={`Sign in to ${appName}`}
        className="w-full max-w-[400px] rounded-[24px] border border-border bg-surface px-6 pt-6 pb-5 text-[13px] leading-[18.85px] tracking-[-0.065px] text-foreground max-[479px]:rounded-[20px] max-[479px]:px-5 max-[479px]:pt-5 max-[479px]:pb-[18px]"
      >
        <div className="grid">
          <motion.div
            {...viewMotion(step === "form")}
            inert={step !== "form"}
            aria-hidden={step !== "form"}
            className={cn("col-start-1 row-start-1 min-w-0", step !== "form" && "pointer-events-none invisible [transition:visibility_0s_linear_110ms]")}
          >
            <header className="grid gap-1">
              <h2 className="text-[20px] leading-[22px] font-medium tracking-[-0.3px]">
                <bdi dir="ltr">Sign in to {appName}</bdi>
              </h2>
              <p className="text-secondary">{labels.subtitle}</p>
            </header>
            {providers.length > 0 && (
              <>
                <div className={cn("mt-5 grid gap-2", providers.length > 1 ? "grid-cols-2" : "grid-cols-1")}>
                  {providers.map((provider) => (
                    <SecondaryButton
                      key={provider}
                      onClick={() => providerSignIn(provider)}
                      disabled={sending || (providerBusy !== null && providerBusy !== provider)}
                      aria-busy={providerBusy === provider}
                    >
                      {provider === "google" ? <GoogleLogo size={16} /> : <GitHubLogo size={16} />}
                      <span className="truncate">{provider === "google" ? "Google" : "GitHub"}</span>
                    </SecondaryButton>
                  ))}
                </div>
                <div className="mt-[18px]">
                  <Divider label={labels.or} />
                </div>
              </>
            )}
            <form onSubmit={submit} noValidate className={providers.length > 0 ? "mt-[18px]" : "mt-5"}>
              <label htmlFor={inputId} className="block font-medium">{emailLabel}</label>
              <input
                ref={inputRef}
                id={inputId}
                type="email"
                autoComplete="email"
                inputMode="email"
                value={email}
                placeholder={labels.placeholder}
                aria-invalid={message?.kind === "error" || undefined}
                aria-describedby={message ? messageId : undefined}
                onChange={(e) => { setEmail(e.target.value); hintConfirmedRef.current = null; if (message) setMessage(null); }}
                className={cn(
                  "mt-2 h-[38px] w-full text-start [unicode-bidi:plaintext] rounded-[14px] border bg-surface px-4 text-[13px] leading-[18.85px] tracking-[-0.065px] text-foreground outline-none placeholder:text-muted focus:border-[color:var(--accent)]",
                  message?.kind === "error" ? "border-[color:color-mix(in_oklab,var(--danger)_78%,var(--warning))]" : "border-border-strong",
                )}
              />
              <div id={messageId} className="h-[30px] text-xs leading-[17.4px]">
                {message?.kind === "error" && (
                  <p role="alert" className="flex items-center gap-1.5 pt-[6px] text-[color:color-mix(in_oklab,var(--danger)_78%,var(--warning))]">
                    <CircleAlert size={14} strokeWidth={1.5} aria-hidden="true" className="shrink-0" />
                    <span>{message.text}</span>
                  </p>
                )}
                {message?.kind === "hint" && (
                  <p className="flex h-6 items-center gap-1.5 pt-[3px] text-secondary">
                    <span>{message.text}</span>
                    <button
                      type="button"
                      onClick={() => { setEmail(message.suggestion ?? email); setMessage(null); hintConfirmedRef.current = null; inputRef.current?.focus(); }}
                      className="cursor-pointer rounded px-1 text-[13px] leading-[18.85px] font-medium text-secondary outline-none hover:text-foreground hover:underline hover:decoration-border-strong hover:underline-offset-[3px] focus-visible:ring-2 focus-visible:ring-[color:var(--accent)]"
                    >
                      <bdi dir="ltr">{message.suggestion}</bdi>
                    </button>
                    <span aria-hidden="true">?</span>
                  </p>
                )}
              </div>
              <PrimaryButton busy={sending} disabled={sending} aria-busy={sending}>
                {sending ? labels.sending : labels.send}
              </PrimaryButton>
            </form>
            <footer className="mt-5 border-t border-border pt-4">
              <p className="text-center text-xs leading-[17.4px] text-balance text-muted">
                {labels.termsPrefix}{" "}
                <a href={termsHref} className="text-[color:var(--accent)] underline decoration-[color:color-mix(in_oklab,var(--accent)_40%,transparent)] underline-offset-2 outline-none hover:decoration-[color:var(--accent)] focus-visible:ring-2 focus-visible:ring-[color:var(--accent)] dark:text-[color:color-mix(in_oklab,var(--accent)_82%,white)]">
                  {labels.terms}
                </a>{" "}
                {labels.termsAnd}{" "}
                <a href={privacyHref} className="text-[color:var(--accent)] underline decoration-[color:color-mix(in_oklab,var(--accent)_40%,transparent)] underline-offset-2 outline-none hover:decoration-[color:var(--accent)] focus-visible:ring-2 focus-visible:ring-[color:var(--accent)] dark:text-[color:color-mix(in_oklab,var(--accent)_82%,white)]">
                  {labels.privacy}
                </a>
                .
              </p>
            </footer>
          </motion.div>

          <motion.div
            {...viewMotion(step === "sent")}
            inert={step !== "sent"}
            aria-hidden={step !== "sent"}
            className={cn("col-start-1 row-start-1 min-w-0", step !== "sent" && "pointer-events-none invisible [transition:visibility_0s_linear_110ms]")}
          >
            <SentView state={state} />
          </motion.div>
        </div>
        <p aria-live="polite" className="sr-only">{announce}</p>
      </section>
    </div>
  );
}
