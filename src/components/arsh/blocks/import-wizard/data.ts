import type { ImportTarget } from "./types";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^\+?[0-9][0-9\s-]*$/;
const PLANS = ["Free", "Pro", "Business"];
const COUNTRY_FIXES: Record<string, string> = {
  usa: "United States",
  us: "United States",
  "u.s.": "United States",
  "u.s.a.": "United States",
  uk: "United Kingdom",
  "u.k.": "United Kingdom",
};
const COUNTRIES = new Set([
  "Germany", "United States", "Japan", "Spain", "Italy", "United Kingdom",
  "France", "Portugal", "Netherlands", "Canada", "Australia", "Brazil",
  "India", "Ireland", "Sweden", "Norway", "Denmark", "Finland", "Poland",
  "Austria", "Switzerland", "Belgium", "New Zealand", "Singapore", "Mexico",
]);

const share = (values: string[], test: (v: string) => boolean) => {
  const filled = values.filter((v) => v.trim() !== "");
  if (!filled.length) return 0;
  return Math.round((filled.filter(test).length / filled.length) * 90);
};

export const contactTargets: ImportTarget[] = [
  {
    key: "fullName", label: "Full name", required: true,
    exact: ["name", "full name"],
    synonyms: ["contact name", "customer", "person"],
    validate: (v) => (v.trim() === "" ? "Name is missing" : null),
  },
  {
    key: "email", label: "Email", required: true,
    exact: ["e-mail address", "email address", "email", "e-mail"],
    synonyms: ["mail", "contact email"],
    validate: (v) => {
      if (v.trim() === "") return "Email is missing";
      if (!EMAIL_RE.test(v.trim())) return "Not a valid email";
      if (v !== v.trim().toLowerCase()) return "Has spaces or capitals";
      return null;
    },
    fix: (v) => {
      const cleaned = v.trim().toLowerCase();
      return EMAIL_RE.test(cleaned) && cleaned !== v ? cleaned : null;
    },
    sniff: (values) => share(values, (v) => EMAIL_RE.test(v.trim())),
  },
  {
    key: "company", label: "Company",
    exact: ["company"],
    synonyms: ["company name", "org", "organization", "organisation", "account"],
  },
  {
    key: "jobTitle", label: "Job title",
    exact: ["job title"],
    synonyms: ["job", "role", "position", "title"],
  },
  {
    key: "phone", label: "Phone",
    exact: ["phone", "phone number"],
    synonyms: ["mobile", "telephone", "cell", "contact number"],
    validate: (v) =>
      v.trim() === "" || (PHONE_RE.test(v.trim()) && v.replace(/\D/g, "").length >= 7)
        ? null
        : "Not a phone number",
    sniff: (values) => share(values, (v) => PHONE_RE.test(v.trim())),
  },
  {
    key: "country", label: "Country",
    exact: ["country"],
    synonyms: ["nation", "location country"],
    validate: (v) =>
      COUNTRY_FIXES[v.trim().toLowerCase()] ? "Use the full country name" : null,
    fix: (v) => COUNTRY_FIXES[v.trim().toLowerCase()] ?? null,
    sniff: (values) => share(values, (v) => COUNTRIES.has(v.trim())),
  },
  {
    key: "plan", label: "Plan",
    exact: ["plan"],
    synonyms: ["subscription plan", "plan tier", "tier", "subscription"],
    validate: (v) => {
      if (v.trim() === "" || PLANS.includes(v)) return null;
      return PLANS.some((p) => p.toLowerCase() === v.trim().toLowerCase())
        ? "Plan names are capitalized"
        : "Not a known plan";
    },
    fix: (v) => PLANS.find((p) => p.toLowerCase() === v.trim().toLowerCase()) ?? null,
    sniff: (values) => share(values, (v) => PLANS.includes(v.trim())),
  },
];

export const existingContactEmails = new Set([
  "emma@northwind.studio",
  "olivia@lumen.io",
  "ryan@fieldwork.io",
  "ava@brightline.co",
]);

export const demoHeaders = [
  "Name", "E-mail address", "Org", "Title", "Mobile", "Country", "Plan tier", "Notes",
];

export const demoRows: string[][] = [
  ["Emma Collins", "emma@northwind.studio", "Northwind Studio", "Product designer", "+49 30 1234 5678", "Germany", "Business", "Renewal in March"],
  ["Olivia Bennett", "olivia@lumen.io", "Lumen", "Platform engineer", "+1 415 555 0142", "United States", "Pro", ""],
  ["Priya Shah", "priya.shah@@lumen.io", "Lumen", "Data lead", "+1 415 555 0178", "United States", "Pro", "Asked about SSO"],
  ["Daniel Kim", "d.kim@parcel.dev", "Parcel", "Backend engineer", "+81 3 5550 0199", "Japan", "Free", ""],
  ["Sofia Ramirez", "sofia@alto.es", "Alto", "Operations lead", "+34 91 555 0101", "Spain", "Pro", ""],
  ["Ryan Sullivan", "ryan@fieldwork.io", "Fieldwork", "Account executive", "+1 646 555 0110", "United States", "Business", ""],
  ["Marco Rossi", " Marco.Rossi@Fieldwork.IT ", "Fieldwork", "Sales engineer", "+39 02 555 0133", "Italy", "Pro", ""],
  ["Hannah Walsh", "hannah@brightline.co", "Brightline", "Customer success", "+44 20 5550 1234", "United Kingdom", "Pro", ""],
  ["", "chloe@brightline.co", "Brightline", "Data analyst", "+44 20 5550 9876", "United Kingdom", "Free", ""],
  ["Ava Mitchell", "ava@brightline.co", "Brightline", "Marketing manager", "+44 20 5550 4567", "United Kingdom", "Business", ""],
  ["Jordan Reyes", "jordan@kestrel.ai", "Kestrel", "Support specialist", "+1 512 555 0166", "USA", "Pro", ""],
  ["Mateo Alvarez", "mateo@alto.es", "Alto", "Mobile engineer", "+34 93 555 0122", "Spain", "Free", ""],
  ["Tyler Hayes", "tyler@kestrel.ai", "Kestrel", "Sales lead", "call me", "United States", "Pro", ""],
  ["Andre Williams", "andre@parcel.dev", "Parcel", "Finance partner", "+1 312 555 0188", "United States", "pro ", ""],
  ["Nathan Cole", "nathan@kestrel.ai", "Kestrel", "Engineering manager", "+1 512 555 0144", "United States", "Business", ""],
  ["Diane Foster", "diane@lumen.io", "Lumen", "Chief operating officer", "+1 415 555 0111", "United States", "Business", ""],
  ["Hana Sato", "hana.sato@kumo", "Kumo", "Designer", "+81 3 5550 1212", "Japan", "Pro", ""],
  ["Lukas Weber", "lukas@feld.de", "Feld", "Frontend engineer", "+49 89 5550 2211", "Germany", "Free", ""],
  ["Chloe Martin", "chloe@maison.fr", "Maison", "Product manager", "+33 1 5550 3344", "France", "Pro", ""],
  ["Oliver Grant", "oliver@harbor.co.uk", "Harbor", "Head of data", "+44 161 555 0100", "U.K.", "Business", ""],
  ["Leo Park", "LEO@NORTHWIND.STUDIO", "Northwind Studio", "Engineer", "+49 30 1234 9999", "Germany", "Pro", ""],
  ["Isabel Costa", "isabel@praia.pt", "Praia", "Founder", "+351 21 555 0123", "Portugal", "Business", ""],
];
