import type { HelpArticle } from "./types";

export function formatCount(value: number): string {
  return new Intl.NumberFormat(undefined).format(value);
}

export function searchArticles(query: string, articles: HelpArticle[]): HelpArticle[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) return articles;
  const scored: { article: HelpArticle; score: number }[] = [];
  for (const article of articles) {
    const title = article.title.toLowerCase();
    const summary = article.summary.toLowerCase();
    const body = article.sections.map((s) => `${s.heading} ${s.body}`).join(" ").toLowerCase();
    let score = 0;
    let matched = true;
    for (const word of words) {
      if (title.includes(word)) score += 4;
      else if (summary.includes(word)) score += 2;
      else if (body.includes(word)) score += 1;
      else {
        matched = false;
        break;
      }
    }
    if (matched) scored.push({ article, score });
  }
  return scored.sort((a, b) => b.score - a.score).map((entry) => entry.article);
}

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

export function slugId(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}`;
}
