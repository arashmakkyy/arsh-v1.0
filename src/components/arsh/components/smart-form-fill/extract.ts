import type { SmartFormFillField, SmartFormFillResult } from "./types";

export const CONTACT_FIELDS: SmartFormFillField[] = [
  { id: "name", label: "Full name", span: 1, placeholder: "Ada Lovelace", autoComplete: "name" },
  { id: "title", label: "Job title", span: 1, placeholder: "Head of partnerships", autoComplete: "organization-title" },
  { id: "company", label: "Company", kind: "company", span: 2, placeholder: "Company name", autoComplete: "organization" },
  { id: "email", label: "Email", kind: "email", span: 1, placeholder: "name@company.com", autoComplete: "email" },
  { id: "phone", label: "Phone", kind: "tel", span: 1, placeholder: "+1 (555) 000-0000", autoComplete: "tel" },
  { id: "address", label: "Address", span: 2, placeholder: "Street, city, region, postcode", autoComplete: "street-address" },
];

export const SAMPLES = [
  {
    label: "Signature",
    text: "Thanks again for the walkthrough on Tuesday. Redlines coming by Friday.\n\nMaya Okafor\nHead of Partnerships, Stripe\nm +1 (415) 555-0142 · o +1 (415) 555-0100\nmaya.okafor@stripe.com\n354 Oyster Pt Blvd, S. San Francisco 94080",
  },
  {
    label: "Messy note",
    text: "fwd from Jonas: met Priya Raman at Config last week,\nshe runs design eng at linear. priya@linear.app\ncell is 628 555 0199, wants a follow up call\noffice near 1 Letterman Dr SF? not 100% sure",
  },
];

const HAND_CHECKED: Record<string, SmartFormFillResult> = {
  [SAMPLES[0]!.text]: {
    name: { value: "Maya Okafor", confidence: 0.99, source: "Maya Okafor" },
    title: { value: "Head of Partnerships", confidence: 0.97, source: "Head of Partnerships" },
    company: { value: "Stripe", confidence: 0.98, source: "Stripe" },
    email: { value: "maya.okafor@stripe.com", confidence: 0.99, source: "maya.okafor@stripe.com" },
    phone: { value: "+1 (415) 555-0142", confidence: 0.72, source: "+1 (415) 555-0142", note: "Two numbers found, picked the mobile one" },
    address: { value: "354 Oyster Point Blvd, South San Francisco, CA 94080", confidence: 0.68, source: "354 Oyster Pt Blvd, S. San Francisco 94080", note: "Expanded abbreviations and added the state" },
  },
  [SAMPLES[1]!.text]: {
    name: { value: "Priya Raman", confidence: 0.96, source: "Priya Raman" },
    title: { value: "Design Engineering Lead", confidence: 0.66, source: "runs design eng", note: "Paraphrased from “runs design eng”" },
    company: { value: "Linear", confidence: 0.94, source: "linear" },
    email: { value: "priya@linear.app", confidence: 0.99, source: "priya@linear.app" },
    phone: { value: "+1 (628) 555-0199", confidence: 0.9, source: "628 555 0199" },
    address: { value: "1 Letterman Drive, San Francisco, CA 94129", confidence: 0.48, source: "1 Letterman Dr SF", note: "The note itself says it is not sure" },
  },
};

function formatPhone(raw: string): string {
  const digits = raw.replace(/\D/g, "").replace(/^1(?=\d{10}$)/, "");
  if (digits.length === 10) return `+1 (${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
  return raw.trim();
}

/** Small local parser for arbitrary pasted text (the simulated read). */
export function parseContact(text: string): SmartFormFillResult {
  const result: SmartFormFillResult = {};
  const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);
  const email = text.match(/[\w.+-]+@[\w-]+\.[\w.]+/);
  if (email) result.email = { value: email[0], confidence: 0.98, source: email[0] };
  const phones = text.match(/\+?1?[\s.(]*\d{3}[\s.)-]*\d{3}[\s.-]*\d{4}/g) ?? [];
  if (phones[0]) {
    result.phone = {
      value: formatPhone(phones[0]),
      confidence: phones.length > 1 ? 0.72 : 0.92,
      source: phones[0].trim(),
      ...(phones.length > 1 ? { note: "Two numbers found, picked the first one" } : {}),
    };
  }
  const titleLine = lines.find((l) => /\b(at|@)\s+[A-Z]/.test(l) && !l.includes("@") || /,\s*[A-Z]/.test(l));
  const atMatch = text.match(/^(.+?)\s+(?:at|@)\s+([A-Z][\w&.-]*(?:\s[A-Z][\w&.-]*)?)\s*$/m);
  const commaMatch = lines.map((l) => l.match(/^([^,]{2,60}),\s*([A-Z][\w&.-]*(?:\s[A-Z][\w&.-]*)?)$/)).find(Boolean);
  if (atMatch) {
    result.title = { value: atMatch[1]!.trim(), confidence: 0.86, source: atMatch[0].trim() };
    result.company = { value: atMatch[2]!.trim(), confidence: 0.9, source: atMatch[2]!.trim() };
  } else if (commaMatch) {
    result.title = { value: commaMatch[1]!.trim(), confidence: 0.9, source: commaMatch[1]!.trim() };
    result.company = { value: commaMatch[2]!.trim(), confidence: 0.9, source: commaMatch[2]!.trim() };
  } else if (titleLine) {
    result.title = { value: titleLine, confidence: 0.7, source: titleLine, note: "Guessed from the signature line" };
  }
  if (!result.company && email) {
    const domain = email[0].split("@")[1]!.split(".")[0]!;
    if (!/gmail|yahoo|outlook|hotmail|icloud/.test(domain)) {
      result.company = { value: domain[0]!.toUpperCase() + domain.slice(1), confidence: 0.76, source: email[0], note: "Inferred from the email domain" };
    }
  }
  const nameLine = lines.find((l) => /^[A-Z][a-z]+(?:\s[A-Z][a-z'-]+){1,2}$/.test(l));
  if (nameLine) result.name = { value: nameLine, confidence: 0.9, source: nameLine };
  const addressLine = lines.find((l) => /\d+\s+.+\b(St|Street|Ave|Avenue|Blvd|Boulevard|Dr|Drive|Rd|Road|Ln|Lane)\b/.test(l));
  if (addressLine) result.address = { value: addressLine, confidence: 0.84, source: addressLine };
  return result;
}

/** Default extractor: hand-checked sample results, local parser otherwise. */
export function simulateExtract(text: string, signal: AbortSignal): Promise<SmartFormFillResult> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      signal.removeEventListener("abort", onAbort);
      resolve(HAND_CHECKED[text] ?? parseContact(text));
    }, 650);
    const onAbort = () => {
      clearTimeout(timer);
      reject(new DOMException("Aborted", "AbortError"));
    };
    if (signal.aborted) onAbort();
    else signal.addEventListener("abort", onAbort);
  });
}
