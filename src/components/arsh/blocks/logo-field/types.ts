import type { ReactNode } from "react";

export interface LogoFieldCaseStudy {
  stat: string;
  statLabel: string;
  quote: string;
  person: { name: string; role: string; photo?: string; hue?: number };
  href?: string;
}

export interface LogoFieldBrand {
  id: string;
  name: string;
  /** Real brand mark node (preferred), rendered inside a 30px box. */
  logo?: ReactNode;
  /** Color SVG/PNG mark URL, drawn as an image. */
  src?: string;
  /** Monochrome SVG URL, drawn in the current text color via CSS mask. */
  mask?: string;
  caseStudy?: LogoFieldCaseStudy;
}

export interface LogoFieldLabels {
  story: string;
  close: string;
  readCaseStudy: (name: string) => string;
  fullStory: string;
}

export const DEFAULT_LABELS: LogoFieldLabels = {
  story: "Story",
  close: "Close case study",
  readCaseStudy: (name) => `${name}: read case study`,
  fullStory: "Read the full story",
};

export interface LogoFieldProps {
  brands?: LogoFieldBrand[];
  count?: number;
  title?: string;
  description?: string;
  onOpenCaseStudy?: (brand: LogoFieldBrand) => boolean | void;
  labels?: Partial<LogoFieldLabels>;
  className?: string;
}
