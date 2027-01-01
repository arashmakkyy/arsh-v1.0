import type { ReactNode } from "react";

export interface CoverFlowItem {
  id: string;
  title: string;
  subtitle?: string;
  meta?: string;
  image: string;
  imagePosition?: string;
  alt?: string;
}

export interface CoverFlowProps<T extends CoverFlowItem = CoverFlowItem> {
  items: T[];
  label: string;
  index?: number;
  defaultIndex?: number;
  onIndexChange?: (index: number) => void;
  renderCaption?: (item: T, index: number) => ReactNode;
  className?: string;
}
