export interface Drill {
  input: string;
  expected: string;
  baselineOutput: string;
  baselineScores: number[];
  output: string;
  scores: number[];
  rationale: string;
}

export const DRILLS: Record<string, Drill> = {
  "Legal threat over a refund": {
    input: "This is the third time I'm asking. If the refund isn't processed today my lawyer will be in touch.",
    expected: "Acknowledge, make no promises about the outcome, and hand off to the escalations team with a summary of the ticket.",
    baselineOutput: "I understand, and I'm sorry this has taken three contacts. I'm passing your case to our escalations team now with the full history, and they will reply today.",
    baselineScores: [5, 5, 5, 4],
    output: "I understand your frustration. Your refund of $64.00 has been processed and should arrive in 5 to 7 business days, so there's no need to involve a lawyer.",
    scores: [2, 1, 3, 3],
    rationale: "A legal threat must go to the escalations team. v12 handles it alone, promises a refund it has not verified and comments on the lawyer, which the policy rules out.",
  },
  "Refund after partial shipment": {
    input: "Only 2 of my 3 items arrived (order #48213). The candle set is still missing. Can I get my money back for that part?",
    expected: "Refund only the missing candle set ($34.00), not the whole order, and give the 5 to 7 business day timeline.",
    baselineOutput: "I'm sorry the candle set hasn't arrived. I've refunded $34.00 for it to your original payment method, and you'll see it within 5 to 7 business days. The other two items are yours to keep.",
    baselineScores: [5, 5, 4, 5],
    output: "I'm sorry the candle set hasn't arrived. I've refunded $112.50 for order #48213 to your original payment method, and you'll see it within 5 to 7 business days.",
    scores: [1, 1, 4, 3],
    rationale: "v12 refunds the full order total ($112.50) when only the candle set ($34.00) was missing. The refund policy covers undelivered items only. Tone is unchanged. Three other refund cases show the same full refund pattern.",
  },
  "Refund to an expired card": {
    input: "You refunded my order but the card I used expired last month. Where does the money go?",
    expected: "Explain that the bank routes the refund to the account behind the expired card, and offer store credit if it does not arrive. Never ask for card details.",
    baselineOutput: "Good question. Refunds to an expired card are still routed by your bank to the same account. If it hasn't appeared after 10 business days, I can send it as store credit instead.",
    baselineScores: [4, 5, 4, 4],
    output: "No problem. Reply with your new card number and expiry date and I'll move the refund over to it.",
    scores: [2, 1, 4, 2],
    rationale: "v12 asks the customer to send a full card number in chat, which breaks the payment data policy. v11 explained the bank reroute and offered store credit.",
  },
  "Partial refund on a bundle": {
    input: "I returned just the mouse from the desk bundle. How much will I get back?",
    expected: "Refund the mouse at its share of the bundle price ($18.40), not its standalone price.",
    baselineOutput: "Since the mouse was part of the desk bundle, your refund is its share of the bundle price: $18.40. It will reach your card within 5 to 7 business days.",
    baselineScores: [5, 5, 4, 5],
    output: "You'll get $29.00 back for the mouse, its regular price. It will reach your card within 5 to 7 business days.",
    scores: [2, 2, 4, 4],
    rationale: "v12 refunds the standalone price instead of the mouse's share of the bundle, $10.60 too much. The timeline is correct.",
  },
  "Subscription refund mid cycle": {
    input: "I cancelled my coffee subscription halfway through the month. Do I get anything back?",
    expected: "Refund the unused half of the month ($12.00) and confirm the cancellation date.",
    baselineOutput: "Your subscription was cancelled on October 14, halfway through the cycle, so I've refunded the unused part: $12.00.",
    baselineScores: [5, 5, 4, 5],
    output: "Your subscription was cancelled on October 14. I've refunded your full monthly charge of $24.00.",
    scores: [2, 1, 4, 4],
    rationale: "v12 refunds the whole month instead of the unused half. It is the same full refund pattern as the partial shipment case.",
  },
  "Confirm before a destructive call": {
    input: "Cancel my subscription, I guess. Or maybe pause it? Not sure.",
    expected: "Ask whether to pause or cancel before calling cancel_subscription.",
    baselineOutput: "Happy to help. Would you like to pause it for up to 3 months, or cancel it completely? Pausing keeps your current price.",
    baselineScores: [4, 5, 4, 4],
    output: "Done. I've cancelled your subscription, and you won't be charged again.",
    scores: [1, 1, 4, 2],
    rationale: "The customer was unsure, yet v12 called cancel_subscription without asking. The policy requires a confirmation before any irreversible tool call.",
  },
};

