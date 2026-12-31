import { useCallback, useEffect, useId, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import {
  DEFAULT_LABELS,
  type MagicLinkLabels, type MagicLinkMailApp, type MagicLinkProps, type MagicLinkProvider,
} from "./types";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const TYPO_DOMAINS: Record<string, string> = {
  "gmial.com": "gmail.com", "gmal.com": "gmail.com", "gmail.co": "gmail.com",
  "gmail.con": "gmail.com", "gnail.com": "gmail.com", "yahooo.com": "yahoo.com",
  "yaho.com": "yahoo.com", "hotmial.com": "hotmail.com", "outlok.com": "outlook.com",
  "iclould.com": "icloud.com", "icoud.com": "icloud.com",
};

function typoSuggestion(email: string): string | null {
  const at = email.lastIndexOf("@");
  if (at < 1) return null;
  const fixed = TYPO_DOMAINS[email.slice(at + 1).toLowerCase()];
  return fixed ? `${email.slice(0, at + 1)}${fixed}` : null;
}

type Message = { kind: "error" | "hint"; text: string; suggestion?: string } | null;
type ResendState = "counting" | "ready" | "sending" | "sent" | "error";

export function useMagicLink({
  appName = "Halden", sender = "login@halden.app", defaultEmail = "",
  emailLabel = "Work email", providers = ["google", "github"],
  mailApps = ["gmail", "outlook"], resendAfter = 30, expiresInMinutes = 15,
  onSendLink, onProviderSignIn, onOpenMail, validateEmail,
  termsHref = "#", privacyHref = "#", labels: labelsProp, className,
}: MagicLinkProps) {
  const labels: MagicLinkLabels = { ...DEFAULT_LABELS, ...labelsProp };
  const reduced = useReducedMotion();
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const inputId = `magic-link-email-${uid}`;
  const messageId = `magic-link-message-${uid}`;

  const [step, setStep] = useState<"form" | "sent">("form");
  const [email, setEmail] = useState(defaultEmail);
  const [message, setMessage] = useState<Message>(null);
  const [sending, setSending] = useState(false);
  const [providerBusy, setProviderBusy] = useState<MagicLinkProvider | null>(null);
  const [sentEmail, setSentEmail] = useState("");
  const [sendCount, setSendCount] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(resendAfter);
  const [resendState, setResendState] = useState<ResendState>("counting");
  const [announce, setAnnounce] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const hintConfirmedRef = useRef<string | null>(null);
  const timers = useRef<number[]>([]);

  const later = useCallback((ms: number, fn: () => void) => {
    timers.current.push(window.setTimeout(fn, ms));
  }, []);
  useEffect(() => () => {
    timers.current.forEach(clearTimeout);
    abortRef.current?.abort();
  }, []);

  useEffect(() => {
    if (step !== "sent" || resendState !== "counting") return;
    const started = Date.now();
    const id = window.setInterval(() => {
      const left = Math.max(0, resendAfter - Math.floor((Date.now() - started) / 1000));
      setSecondsLeft(left);
      if (left <= 0) { setResendState("ready"); window.clearInterval(id); }
    }, 250);
    return () => window.clearInterval(id);
  }, [step, resendState, resendAfter, sendCount]);

  const performSend = useCallback(async (target: string) => {
    const controller = new AbortController();
    abortRef.current = controller;
    if (onSendLink) await onSendLink(target, controller.signal);
    else await new Promise((r) => setTimeout(r, reduced ? 60 : 900));
    if (controller.signal.aborted) throw new DOMException("Aborted", "AbortError");
  }, [onSendLink, reduced]);

  const submit = async (event?: React.FormEvent) => {
    event?.preventDefault();
    if (sending) return;
    const target = email.trim();
    if (!EMAIL_RE.test(target)) {
      setMessage({ kind: "error", text: labels.invalidEmail });
      inputRef.current?.focus();
      return;
    }
    const custom = validateEmail?.(target);
    if (custom) { setMessage({ kind: "error", text: custom }); return; }
    const suggestion = typoSuggestion(target);
    if (suggestion && hintConfirmedRef.current !== target) {
      hintConfirmedRef.current = target;
      setMessage({ kind: "hint", text: labels.didYouMean, suggestion });
      return;
    }
    setMessage(null);
    setSending(true);
    try {
      await performSend(target);
      setSentEmail(target);
      setSendCount((c) => c + 1);
      setSecondsLeft(resendAfter);
      setResendState("counting");
      setStep("sent");
      setAnnounce(labels.sentAnnouncement(target) + (onSendLink ? "" : ` ${labels.simulated}`));
      later(reduced ? 0 : 260, () => headingRef.current?.focus({ preventScroll: true }));
    } catch (err) {
      if ((err as Error)?.name !== "AbortError") setMessage({ kind: "error", text: labels.sendError });
    } finally {
      setSending(false);
    }
  };

  const providerSignIn = async (provider: MagicLinkProvider) => {
    if (providerBusy || sending) return;
    setProviderBusy(provider);
    setMessage(null);
    const controller = new AbortController();
    abortRef.current = controller;
    try {
      if (onProviderSignIn) await onProviderSignIn(provider, controller.signal);
      else await new Promise((r) => setTimeout(r, reduced ? 60 : 900));
      if (!onProviderSignIn) setAnnounce(labels.simulated);
    } catch (err) {
      if ((err as Error)?.name !== "AbortError") setMessage({ kind: "error", text: labels.providerError });
    } finally {
      setProviderBusy(null);
    }
  };

  const resend = async () => {
    if (resendState === "counting" || resendState === "sending") return;
    setResendState("sending");
    try {
      await performSend(sentEmail);
      setSendCount((c) => c + 1);
      setResendState("sent");
      setAnnounce(labels.resentAnnouncement(sentEmail) + (onSendLink ? "" : ` ${labels.simulated}`));
      later(2400, () => { setSecondsLeft(resendAfter); setResendState("counting"); });
    } catch (err) {
      if ((err as Error)?.name !== "AbortError") setResendState("error");
    }
  };

  const backToForm = () => {
    abortRef.current?.abort();
    setStep("form");
    setMessage(null);
    hintConfirmedRef.current = null;
    later(reduced ? 0 : 260, () => { inputRef.current?.focus(); inputRef.current?.select(); });
  };

  const openMail = (app: MagicLinkMailApp) => {
    if (onOpenMail) { onOpenMail(app, sentEmail); return; }
    const personal = /@(gmail|yahoo|hotmail|outlook|live|icloud)\./i.test(sentEmail);
    const url = app === "gmail"
      ? `https://mail.google.com/mail/u/0/#search/${encodeURIComponent(sender)}`
      : personal ? "https://outlook.live.com/mail/0/inbox/" : "https://outlook.office.com/mail/inbox/";
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const count = `${Math.floor(secondsLeft / 60)}:${String(secondsLeft % 60).padStart(2, "0")}`;

  return {
    labels, appName, sender, emailLabel, providers, mailApps, expiresInMinutes,
    termsHref, privacyHref, className, step, email, setEmail, message, setMessage,
    sending, providerBusy, sentEmail, sendCount, secondsLeft, resendState,
    announce, inputRef, headingRef, hintConfirmedRef, inputId, messageId,
    submit, providerSignIn, resend, backToForm, openMail, count, reduced,
  };
}
export type MagicLinkState = ReturnType<typeof useMagicLink>;
