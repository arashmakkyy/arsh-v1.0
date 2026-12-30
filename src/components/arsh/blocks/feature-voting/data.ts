import type { FeatureRequest, FeatureSort } from "./types";

function daysAgo(days: number): string {
  return new Date(Date.now() - days * 86_400_000).toISOString().slice(0, 10);
}

export const sampleRequests: FeatureRequest[] = [
  {
    id: "linear-sync",
    title: "Two-way sync with Linear issues",
    status: "planned",
    votes: 412,
    comments: 38,
    createdAt: daysAgo(44),
    trend: 38,
    tag: { label: "Linear", mark: "linear" },
    voters: [
      { name: "Hannah Walsh" },
      { name: "Emma Collins" },
      { name: "Daniel Kim" },
      { name: "Priya Nair" },
    ],
  },
  {
    id: "okta-saml",
    title: "SAML single sign-on with Okta",
    status: "progress",
    votes: 351,
    comments: 44,
    createdAt: daysAgo(87),
    trend: 24,
    tag: { label: "Okta", mark: "okta" },
    voters: [
      { name: "Andre Williams" },
      { name: "Mateo Alvarez" },
      { name: "Diane Foster" },
      { name: "Tom Becker" },
    ],
  },
  {
    id: "slack-shipped",
    title: "Post to Slack when a request ships",
    status: "shipped",
    votes: 286,
    comments: 21,
    createdAt: daysAgo(62),
    trend: 12,
    tag: { label: "Slack", mark: "slack" },
    voters: [
      { name: "Jordan Reyes" },
      { name: "Hannah Walsh" },
      { name: "Lena Fischer" },
      { name: "Omar Haddad" },
    ],
  },
  {
    id: "notion-roadmap",
    title: "Embed the public roadmap in Notion",
    status: "planned",
    votes: 158,
    comments: 17,
    createdAt: daysAgo(23),
    trend: 31,
    tag: { label: "Notion", mark: "notion" },
    voters: [
      { name: "Chloe Nguyen" },
      { name: "Jasmine Brooks" },
      { name: "Felix Wagner" },
      { name: "Sara Lindqvist" },
    ],
  },
  {
    id: "github-discussions",
    title: "Import ideas from GitHub Discussions",
    status: "review",
    votes: 97,
    comments: 12,
    createdAt: daysAgo(9),
    trend: 42,
    tag: { label: "GitHub", mark: "github" },
    voters: [
      { name: "Marcus Johnson" },
      { name: "Daniel Kim" },
      { name: "Aiko Tanaka" },
      { name: "Ruth Meyer" },
    ],
  },
];

/** Names that drop in as live voters on the sample board. */
export const liveVoterPool = [
  "Emma Collins",
  "Daniel Kim",
  "Mateo Alvarez",
  "Diane Foster",
  "Jasmine Brooks",
  "Chloe Nguyen",
  "Marcus Johnson",
  "Hannah Walsh",
  "Jordan Reyes",
  "Andre Williams",
];

export function sortRequests(requests: FeatureRequest[], sort: FeatureSort): string[] {
  const rows = [...requests];
  if (sort === "new") {
    rows.sort((a, b) => b.createdAt.localeCompare(a.createdAt) || b.votes - a.votes);
  } else if (sort === "trending") {
    rows.sort((a, b) => (b.trend ?? 0) - (a.trend ?? 0) || b.votes - a.votes);
  } else {
    rows.sort((a, b) => b.votes - a.votes);
  }
  return rows.map((r) => r.id);
}

const SYNONYMS: Record<string, string[]> = {
  sso: ["saml", "sign", "login", "okta", "auth"],
  login: ["saml", "sign", "sso", "okta", "auth"],
  okta: ["saml", "sso", "login"],
  auth: ["saml", "sso", "login", "okta"],
  sync: ["two", "way", "issues"],
  chat: ["slack", "post", "notify"],
  notify: ["slack", "post", "ships"],
  export: ["download", "csv"],
  import: ["discussions", "ideas"],
};

const STOPWORDS = new Set(["with", "the", "for", "and", "to", "in", "on", "of", "a", "an"]);

function words(text: string): string[] {
  return text
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length > 1 && !STOPWORDS.has(w));
}

/** Built-in duplicate finder: ranks by shared words, prefixes and synonyms. */
export function findSimilarRequests(
  query: string,
  requests: FeatureRequest[],
  limit = 3,
): FeatureRequest[] {
  const q = words(query);
  if (q.length === 0) return [];
  const expanded = new Set<string>();
  for (const w of q) {
    expanded.add(w);
    for (const s of SYNONYMS[w] ?? []) expanded.add(s);
  }
  const scored = requests
    .map((r) => {
      const titleWords = words(r.title);
      const tagWords = r.tag ? words(r.tag.label) : [];
      let score = 0;
      for (const w of expanded) {
        if (titleWords.includes(w)) score += q.includes(w) ? 3 : 2;
        else if (titleWords.some((t) => t.startsWith(w) || w.startsWith(t))) score += 1;
        if (tagWords.includes(w)) score += 2;
      }
      return { r, score };
    })
    .filter((s) => s.score >= 3)
    .sort((a, b) => b.score - a.score || b.r.votes - a.r.votes);
  return scored.slice(0, limit).map((s) => s.r);
}
