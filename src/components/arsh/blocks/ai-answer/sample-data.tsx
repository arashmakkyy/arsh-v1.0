import type { AnswerSource } from "./types";

export interface SampleScript {
  question: string;
  title: string;
  reasoning: string;
  thoughtSeconds: number;
  sources: AnswerSource[];
  markdown: string;
  tokens: number;
  seconds: number;
  followUps: string[];
}

const WEBDEV: AnswerSource = {
  id: "webdev",
  title: "Sign in with a passkey through form autofill",
  site: "web.dev",
  domain: "web.dev",
  url: "https://web.dev/articles/passkey-form-autofill",
  date: "Oct 14, 2026",
  snippet:
    "Offer passkeys in the autofill menu next to saved passwords, so people can try one without a separate prompt.",
};
const MDN: AnswerSource = {
  id: "mdn",
  title: "Web Authentication API",
  site: "MDN",
  domain: "developer.mozilla.org",
  url: "https://developer.mozilla.org/en-US/docs/Web/API/Web_Authentication_API",
  date: "Sep 28, 2026",
  snippet:
    "WebAuthn lets a site register and authenticate with public key credentials instead of passwords.",
};
const ONEPASSWORD: AnswerSource = {
  id: "1password",
  title: "Save and sign in with passkeys",
  site: "1Password",
  domain: "1password.com",
  url: "https://1password.com/passkeys",
  date: "Aug 19, 2026",
  snippet: "Passkeys saved in a password manager sync across devices and fill like passwords do.",
};
const APPLE: AnswerSource = {
  id: "apple",
  title: "Passkeys",
  site: "Apple Developer",
  domain: "developer.apple.com",
  url: "https://developer.apple.com/passkeys/",
  date: "Sep 9, 2026",
  snippet:
    "Passkeys sync through iCloud Keychain, and cross-device sign-in uses a QR code with a Bluetooth proximity check.",
};
const AUTH0: AnswerSource = {
  id: "auth0",
  title: "Passkeys",
  site: "Auth0 Docs",
  domain: "auth0.com",
  url: "https://auth0.com/docs/authenticate/database-connections/passkeys",
  date: "Sep 3, 2026",
  snippet:
    "Progressive enrollment offers a passkey after a successful sign-in, while password sign-in stays available.",
};
const GITHUB: AnswerSource = {
  id: "github",
  title: "About passkeys",
  site: "GitHub Docs",
  domain: "docs.github.com",
  url: "https://docs.github.com/en/authentication/authenticating-with-a-passkey/about-passkeys",
  date: "Oct 2, 2026",
  snippet:
    "Recovery codes are shown once; store only hashes and let people generate a new set when they need one.",
};
const OKTA: AnswerSource = {
  id: "okta",
  title: "Configure the FIDO2 (WebAuthn) authenticator",
  site: "Okta Help",
  domain: "help.okta.com",
  url: "https://help.okta.com/en-us/content/topics/security/mfa/fido2.htm",
  date: "Jul 30, 2026",
  snippet:
    "Admins can reset a person's authenticators so they enroll again at next sign-in, without a bypass.",
};
const WIKIPEDIA: AnswerSource = {
  id: "wikipedia",
  title: "WebAuthn",
  site: "Wikipedia",
  domain: "en.wikipedia.org",
  url: "https://en.wikipedia.org/wiki/WebAuthn",
  date: "Oct 21, 2026",
  snippet: "Security keys connect over USB or NFC and work on any device with a matching port.",
};

export const SAMPLE_SCRIPTS: SampleScript[] = [
  {
    question: "How do we roll out passkeys without locking anyone out?",
    title: "Passkeys",
    reasoning:
      "Keep existing sign-in methods available while people enroll and test a backup. Check how autofill and recovery work across devices.",
    thoughtSeconds: 9,
    sources: [WEBDEV, MDN, ONEPASSWORD, APPLE, AUTH0, GITHUB, OKTA, WIKIPEDIA],
    markdown:
      "Keep passwords available while people try passkeys. [5]\n\n- **Invite** people to create a passkey after signing in. [6]\n- **Offer autofill** alongside saved passwords. [1] [2]\n- **Test recovery** on a second device before retiring passwords. [4]",
    tokens: 101,
    seconds: 10.1,
    followUps: [
      "How should account recovery work once passwords are optional?",
      "What should we measure before each rollout stage?",
      "How do people sign in on a device without their passkey?",
    ],
  },
  {
    question: "How should account recovery work once passwords are optional?",
    title: "How should account recovery work once passwords are optional?",
    reasoning:
      "Recovery is where passkey rollouts tend to fail, because the fallback becomes the weakest way in. The answer should keep recovery as strong as sign-in: verified channels, a short delay for risky changes, and a fresh passkey at the end instead of a temporary password.",
    thoughtSeconds: 6,
    sources: [GITHUB, APPLE, OKTA, AUTH0],
    markdown:
      "Recovery should be as hard to abuse as sign-in, or attackers will go through it instead. Most people never need it, because synced passkeys come back with their platform account on a new device. [2]\n\n### A recovery flow that holds up\n\n1. **Start with what still works.** Offer a second passkey or a security key first, then a link to a verified email.\n2. **Delay risky changes.** Hold a passkey added through recovery for a few hours and notify every verified channel, so the owner can cancel.\n3. **Give admins a reset, not a bypass.** In workforce tools, an admin clears the credentials and the person enrolls again at next sign-in. [3]\n4. **Offer recovery codes to people who want them.** Show them once, store only hashes, and let people generate a new set. [1]\n\nEnd every recovery with a new passkey, so the person leaves with a working credential instead of a temporary password. [4]",
    tokens: 312,
    seconds: 10.1,
    followUps: [
      "How do we roll out passkeys without locking anyone out?",
      "What should we measure before each rollout stage?",
      "How do people sign in on a device without their passkey?",
    ],
  },
  {
    question: "What should we measure before each rollout stage?",
    title: "What should we measure before each rollout stage?",
    reasoning:
      "Enrollment alone is a vanity number here. The useful signals show whether people actually get in with a passkey, whether they fall back to passwords, and whether recovery load moves. A small table of signals plus explicit gates between stages answers it.",
    thoughtSeconds: 7,
    sources: [WEBDEV, MDN, AUTH0],
    markdown:
      "Measure whether people get in, not just whether they enroll. A rising enrollment number can hide people who fall back to passwords or get stuck in recovery.\n\n### Signals to track\n\n| Signal | What it tells you | Healthy trend |\n| --- | --- | --- |\n| Enrollment | Active accounts with a passkey | Rising weekly |\n| Passkey success | Passkey attempts that complete | Above password success |\n| Fallbacks | Passkey offered, password used | Falling |\n| Recovery | Lockouts per 1,000 sign-ins | Flat or falling |\n\nRecord the credential type on every sign-in event. The returned credential's `authenticatorAttachment` tells you whether the passkey came from this device or another one. [2]\n\n```js track-sign-in.js\n// One event per passkey sign-in attempt\nanalytics.track(\"passkey_sign_in\", {\n  result: verified ? \"success\" : \"failed\",\n  attachment: credential.authenticatorAttachment, // \"platform\" or \"cross-platform\"\n  autofill: true,\n});\n```\n\n### Gates between stages\n\n- **Prompt everyone** once passkey success holds steady for two weeks. [3]\n- **Count a fallback** whenever the autofill menu offered a passkey and a password was used instead. [1]\n- **Make passwords optional** only when recovery stays flat after the previous stage.",
    tokens: 399,
    seconds: 12.7,
    followUps: [
      "How do we roll out passkeys without locking anyone out?",
      "How should account recovery work once passwords are optional?",
      "How do people sign in on a device without their passkey?",
    ],
  },
  {
    question: "How do people sign in on a device without their passkey?",
    title: "How do people sign in on a device without their passkey?",
    reasoning:
      "Someone on a borrowed laptop or a new work machine still needs a way in. Cross-device sign-in covers most of it, security keys cover the rest, and the password path stays as a fallback while it exists.",
    thoughtSeconds: 5,
    sources: [APPLE, WEBDEV, MDN, WIKIPEDIA],
    markdown:
      "They can use the passkey on their phone. The browser shows a QR code, the phone scans it, and a Bluetooth proximity check confirms the two devices are near each other. [1] Nothing is installed on the borrowed device.\n\n### What to support\n\n- **Cross-device sign-in.** Browsers offer it when you call WebAuthn normally, so there is no extra code to write. [3]\n- **Security keys.** USB and NFC keys work on any device with a matching port or reader. [4]\n- **Your existing fallback.** Until passwords are optional, the password and two-factor path stays available.\n\nAfter a cross-device sign-in on a device the person owns, offer to create a passkey there, so the next sign-in is one step. [2]",
    tokens: 241,
    seconds: 8.2,
    followUps: [
      "How do we roll out passkeys without locking anyone out?",
      "How should account recovery work once passwords are optional?",
      "What should we measure before each rollout stage?",
    ],
  },
];

export const SAMPLE_QUESTIONS = SAMPLE_SCRIPTS.map(s => s.question);
