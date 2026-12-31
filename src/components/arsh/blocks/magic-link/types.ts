export type MagicLinkProvider = "google" | "github";
export type MagicLinkMailApp = "gmail" | "outlook";

export interface MagicLinkLabels {
  subtitle: string;
  or: string;
  placeholder: string;
  send: string;
  sending: string;
  didYouMean: string;
  invalidEmail: string;
  sendError: string;
  providerError: string;
  inboxTitle: string;
  inboxSubtitle: string;
  from: string;
  expiresIn: (minutes: number) => string;
  openGmail: string;
  openOutlook: string;
  changeEmail: string;
  resendIn: string;
  resend: string;
  resending: string;
  resent: string;
  retryResend: string;
  termsPrefix: string;
  terms: string;
  termsAnd: string;
  privacy: string;
  sentAnnouncement: (email: string) => string;
  resentAnnouncement: (email: string) => string;
  simulated: string;
}

export const DEFAULT_LABELS: MagicLinkLabels = {
  subtitle: "Get a sign-in link by email.",
  or: "or",
  placeholder: "you@company.com",
  send: "Send magic link",
  sending: "Sending…",
  didYouMean: "Did you mean",
  invalidEmail: "Check the email address for typos",
  sendError: "We couldn't send the link. Try again.",
  providerError: "Couldn't start sign in. Try again.",
  inboxTitle: "Check your inbox",
  inboxSubtitle: "We sent a sign in link to",
  from: "From",
  expiresIn: (minutes) => `expires in ${minutes} minutes`,
  openGmail: "Open Gmail",
  openOutlook: "Open Outlook",
  changeEmail: "Change email",
  resendIn: "Resend in",
  resend: "Resend link",
  resending: "Sending…",
  resent: "New link sent",
  retryResend: "Retry resend",
  termsPrefix: "By continuing, you agree to the",
  terms: "Terms",
  termsAnd: "and",
  privacy: "Privacy Policy",
  sentAnnouncement: (email) => `Magic link sent to ${email}.`,
  resentAnnouncement: (email) => `New magic link sent to ${email}.`,
  simulated: "Simulated, nothing was sent",
};

export interface MagicLinkProps {
  /** Product name used in the title ("Sign in to Halden"). */
  appName?: string;
  /** Address the link comes from; shown on the inbox step. */
  sender?: string;
  defaultEmail?: string;
  emailLabel?: string;
  /** Social buttons in order; pass [] to hide them and the divider. */
  providers?: MagicLinkProvider[];
  /** Inbox shortcuts; pass [] to hide them. */
  mailApps?: MagicLinkMailApp[];
  /** Seconds before the link can be sent again. */
  resendAfter?: number;
  /** Link validity shown on the inbox step (display only). */
  expiresInMinutes?: number;
  /** Sends the link (first send and every resend). Throw to show the error state. */
  onSendLink?: (email: string, signal: AbortSignal) => Promise<void> | void;
  /** Starts a social sign in. Throw to show an inline error. */
  onProviderSignIn?: (provider: MagicLinkProvider, signal: AbortSignal) => Promise<void> | void;
  /** Handles the inbox shortcuts; defaults open Gmail/Outlook in a new tab. */
  onOpenMail?: (app: MagicLinkMailApp, email: string) => void;
  /** Extra validation after the format check; return an error message to block. */
  validateEmail?: (email: string) => string | null | undefined;
  termsHref?: string;
  privacyHref?: string;
  labels?: Partial<MagicLinkLabels>;
  className?: string;
}
