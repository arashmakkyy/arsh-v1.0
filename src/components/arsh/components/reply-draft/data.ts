import type {
  ReplyDraftLength,
  ReplyDraftMessage,
  ReplyDraftRequest,
  ReplyDraftSuggestion,
  ReplyDraftTone,
} from "./types";

export const replyDraftSampleMessage: ReplyDraftMessage = {
  from: { name: "Diane Foster", email: "diane.foster@haldenlogistics.com" },
  subject: "Renewal call",
  body: "Can we move our call to Thursday afternoon? Does the Business plan include Okta SSO?",
  receivedAt: "9:14 AM",
};

export const replyDraftSampleSuggestions: ReplyDraftSuggestion[] = [
  { id: "thursday", label: "Thursday" },
  { id: "friday", label: "Friday" },
  { id: "ask-daniel", label: "Ask Daniel" },
];

/** [greeting, core, medium sentence, long paragraph, sign-off] per suggestion and tone. */
type DraftParts = [string, string, string, string, string];

const SAMPLE_DRAFTS: Record<string, Record<ReplyDraftTone, DraftParts>> = {
  thursday: {
    friendly: [
      "Hi Diane,",
      "Thursday at 2 PM works. I sent an updated invite. Yes, Business includes Okta SSO.",
      " I can send the setup guide before our call.",
      "I can send the setup guide before our call. Looking forward to getting all 180 seats renewed with you!",
      "Talk soon,\nRyan",
    ],
    concise: [
      "Hi Diane,",
      "Thursday at 2:00 PM works, updated invite sent. SAML SSO with Okta is included on the Business plan.",
      " I can share the Okta setup guide if useful.",
      "I can share the Okta setup guide if useful. The renewal for 180 seats is ready to sign.",
      "Best,\nRyan",
    ],
    formal: [
      "Dear Diane,",
      "Thank you for your note. I have moved our call to Thursday at 2:00 PM and sent an updated invitation. I can also confirm that SAML single sign-on with Okta is included in the Business plan.",
      " Should your IT lead wish to review the configuration in advance, I would be glad to share our Okta setup guide.",
      "Should your IT lead wish to review the configuration in advance, I would be glad to share our Okta setup guide. We look forward to continuing our partnership with the renewal of your 180 seats.",
      "Kind regards,\nRyan Sullivan",
    ],
  },
  friday: {
    friendly: [
      "Hi Diane,",
      "Thursday's packed on my end, unfortunately. Would Friday at 10:00 AM work instead? On SSO: yes, SAML with Okta is included on the Business plan, so your IT lead is all set.",
      " If Friday doesn't suit, send me a couple of times and I'll make one work.",
      "If Friday doesn't suit, send me a couple of times and I'll make one work. Thanks again for the quick turnaround on the quote!",
      "Talk soon,\nRyan",
    ],
    concise: [
      "Hi Diane,",
      "Thursday is full for me. Does Friday at 10:00 AM work? SAML SSO with Okta is included on Business.",
      " Otherwise, send two times that suit you.",
      "Otherwise, send two times that suit you. The quote stays valid through November 14.",
      "Best,\nRyan",
    ],
    formal: [
      "Dear Diane,",
      "Unfortunately, I am unavailable on Thursday afternoon. Might Friday at 10:00 AM suit you instead? Regarding your IT lead's question, SAML single sign-on with Okta is included in the Business plan.",
      " If Friday is not convenient, please let me know a few times that work for your team.",
      "If Friday is not convenient, please let me know a few times that work for your team. The quote remains valid through November 14.",
      "Kind regards,\nRyan Sullivan",
    ],
  },
  "ask-daniel": {
    friendly: [
      "Hi Diane,",
      "Thursday afternoon works, I'll send an invite for 2:00 PM. I'm looping in Daniel Kim from our solutions team, who set up Okta SSO for three customers this month.",
      " He can join the call and answer anything your IT lead throws at him.",
      "He can join the call and answer anything your IT lead throws at him. Thanks for keeping things moving, Diane!",
      "Talk soon,\nRyan",
    ],
    concise: [
      "Hi Diane,",
      "Thursday at 2:00 PM works, invite to follow. Adding Daniel Kim from solutions for the SSO questions.",
      " He'll join the call to cover the Okta setup.",
      "He'll join the call to cover the Okta setup. Renewal paperwork is ready when you are.",
      "Best,\nRyan",
    ],
    formal: [
      "Dear Diane,",
      "Thursday at 2:00 PM suits us well, and I will send an invitation shortly. I have copied my colleague Daniel Kim, a solutions engineer, who can address your IT lead's questions about Okta SSO.",
      " He will join the call to walk through the configuration in detail.",
      "He will join the call to walk through the configuration in detail. Thank you for your continued partnership.",
      "Kind regards,\nRyan Sullivan",
    ],
  },
};

function compose(parts: DraftParts, length: ReplyDraftLength): string {
  const [greeting, core, medium, long, signOff] = parts;
  if (length === "short") return `${greeting}\n\n${core}\n\n${signOff}`;
  if (length === "medium") return `${greeting}\n\n${core}${medium}\n\n${signOff}`;
  return `${greeting}\n\n${core}\n\n${long}\n\n${signOff}`;
}

function genericDraft(request: ReplyDraftRequest): string {
  const first = request.message.from.name.split(" ")[0] ?? request.message.from.name;
  const hint = request.suggestion?.label;
  const greeting = request.tone === "formal" ? `Dear ${first},` : `Hi ${first},`;
  const signOff =
    request.tone === "friendly" ? "Talk soon," : request.tone === "formal" ? "Kind regards," : "Best,";
  const core = hint
    ? `Thanks for your message. ${hint} works for me, and I'll follow up with the details shortly.`
    : "Thanks for your message. I'll follow up with the details shortly.";
  const extra =
    request.length === "short"
      ? ""
      : request.length === "medium"
        ? " Let me know if anything else would help in the meantime."
        : "\n\nLet me know if anything else would help in the meantime, and I'll make sure you have everything you need before we speak.";
  return `${greeting}\n\n${core}${extra}\n\n${signOff}`;
}

/**
 * Built-in simulation used when no `generate` is passed. Returns the whole
 * draft; the component streams it locally in chunks. Nothing is sent anywhere.
 */
export function simulateReplyDraft(request: ReplyDraftRequest): Promise<string> {
  const table = request.suggestion ? SAMPLE_DRAFTS[request.suggestion.id] : undefined;
  const parts = table?.[request.tone];
  return Promise.resolve(parts ? compose(parts, request.length) : genericDraft(request));
}
