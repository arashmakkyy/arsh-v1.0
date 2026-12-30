/** Email validation with specific, human messages, plus typo suggestions. */

const KNOWN_DOMAINS = [
  "gmail.com",
  "yahoo.com",
  "hotmail.com",
  "outlook.com",
  "icloud.com",
  "proton.me",
  "aol.com",
  "live.com",
];

function editDistance(a: string, b: string): number {
  const rows = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) rows[0]![j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      rows[i]![j] = Math.min(
        rows[i - 1]![j]! + 1,
        rows[i]![j - 1]! + 1,
        rows[i - 1]![j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
    }
  }
  return rows[a.length]![b.length]!;
}

/** Returns a corrected address when the domain looks like a known typo. */
export function typoSuggestion(email: string): string | null {
  const at = email.lastIndexOf("@");
  if (at < 1) return null;
  const domain = email.slice(at + 1).toLowerCase();
  if (!domain.includes(".") || KNOWN_DOMAINS.includes(domain)) return null;
  let best: string | null = null;
  let bestDistance = 3;
  for (const known of KNOWN_DOMAINS) {
    const distance = editDistance(domain, known);
    if (distance < bestDistance) {
      bestDistance = distance;
      best = known;
    }
  }
  return best ? `${email.slice(0, at + 1)}${best}` : null;
}

/** Returns a specific validation message, or null when the address is valid. */
export function validateEmail(raw: string): string | null {
  const email = raw.trim();
  if (!email) return "Enter your email address";
  if (/\s/.test(email)) return "That email has a space in it";
  const at = email.lastIndexOf("@");
  if (at < 0) return "Add an @ and your domain, like you@company.com";
  if (at === 0) return "Add your name before the @, like you@company.com";
  const domain = email.slice(at + 1);
  if (!domain) return "Add your domain after the @, like you@company.com";
  if (!domain.includes("."))
    return `Finish your domain, like ${email.slice(0, at + 1)}${domain}.com`;
  const [host, ...rest] = domain.split(".");
  const tld = rest[rest.length - 1] ?? "";
  if (!host || tld.length < 2)
    return "That domain looks unfinished, like you@company.com";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email))
    return "That email doesn't look complete";
  return null;
}
