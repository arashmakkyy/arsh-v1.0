import type { ReactNode } from "react";
import type { HelpCenterLabels } from "./labels";

export type HelpPage = "articles" | "site" | "insights" | "feedback";
export type HelpArticleStatus = "published" | "draft" | "review";
export type HelpVisibility = "public" | "internal";

export interface HelpArticleSection {
  heading: string;
  body: string;
  steps?: string[];
}

export interface HelpArticle {
  id: string;
  title: string;
  categoryId: string;
  summary: string;
  /** Display string such as "2 days ago"; hosts format their own dates. */
  updated: string;
  updatedDaysAgo?: number;
  readingMinutes: number;
  sections: HelpArticleSection[];
  status?: HelpArticleStatus;
  views?: number;
  votes?: number;
  helpfulVotes?: number;
  author?: string;
  reviewed?: string;
  reviewedThisQuarter?: boolean;
  reviewDue?: boolean;
  /** Curated position in the public Popular articles list (lower first). */
  popular?: number;
  /** Top search query that lands on this article, when known. */
  landingQuery?: string;
  /** Generic brand mark label drawn as a geometric tile, never a logo lockup. */
  mark?: string;
  logoUrl?: string;
  visibility?: HelpVisibility;
  searchesLanding?: number;
}

export interface HelpCategory {
  id: string;
  name: string;
  shortName?: string;
  description: string;
  icon: "start" | "billing" | "team" | "integrations" | "security" | "troubleshooting" | (string & {});
  tone?: "sky" | "violet" | "teal" | "amber" | "rose" | "green" | "orchid";
}

export interface HelpSearchQuery {
  query: string;
  count: number;
  clickRate: number;
  articleId?: string;
  delta?: number;
}

export interface HelpMissedSearch {
  query: string;
  count: number;
  lastSeen: string;
}

export interface HelpFeedbackItem {
  id: string;
  articleId: string;
  helpful: boolean;
  name: string;
  company?: string;
  avatar?: string;
  date: string;
  comment: string;
  resolved?: boolean;
  reply?: string;
}

export interface HelpViewer {
  name: string;
  avatar?: string;
  email?: string;
}

export interface HelpCenterProps {
  articles?: HelpArticle[];
  categories?: HelpCategory[];
  brand?: string;
  heading?: string;
  suggestions?: string[];
  defaultArticleId?: string;
  defaultPage?: HelpPage;
  search?: (query: string, articles: HelpArticle[]) => HelpArticle[];
  searches?: HelpSearchQuery[];
  insights?: { searches: number; openedRate: number; noResultsRate: number; ticketsAvoided: number };
  missedSearches?: HelpMissedSearch[];
  feedback?: HelpFeedbackItem[];
  viewer?: HelpViewer;
  siteUrl?: string;
  onArticleOpen?: (article: HelpArticle) => void;
  onArticleChange?: (article: HelpArticle) => void;
  onReorder?: (categoryId: string, articleIds: string[]) => void;
  onFeedback?: (articleId: string, helpful: boolean, comment?: string) => void | Promise<void>;
  onContact?: () => void | Promise<void>;
  labels?: Partial<HelpCenterLabels>;
  hideHeader?: boolean;
  headerSlot?: ReactNode;
  logo?: ReactNode;
  logoUrl?: string;
  className?: string;
}
