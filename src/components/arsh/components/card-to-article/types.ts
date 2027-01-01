import type { ReactNode } from "react";

export interface ArticleItem {
  id: string;
  title: string;
  image: string;
  imageAlt: string;
  body: ReactNode;
  tag?: string;
  meta?: string;
}

export interface CardToArticleProps {
  items: ArticleItem[];
  /** Id of the open article. Leave it out for uncontrolled use. */
  value?: string | null;
  /** Initially open article when uncontrolled. */
  defaultValue?: string | null;
  onValueChange?: (id: string | null) => void;
  /**
   * Ratio of the card and the article hero. They match, so the morph is a
   * pure scale with no distortion. Defaults to 4 / 3, flipping to 3 / 4
   * portrait cards below 520px of container width.
   */
  aspectRatio?: number;
  closeLabel?: string;
  className?: string;
}
