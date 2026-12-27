import { BookOpen, Boxes, History, LayoutTemplate, MessagesSquare, Palette, PanelsTopLeft, Route } from "lucide-react";
import type { SiteHeaderItem } from "../../components/arsh/blocks/site-header";
import { photo } from "../_shared/media";

const icon = { size: 16, strokeWidth: 1.75, "aria-hidden": true } as const;
const curvedFacade = photo("curved-facade");

export const siteHeaderItems: SiteHeaderItem[] = [
  {
    value: "product",
    label: "Product",
    links: [
      { label: "Components", description: "140 interactive React components", icon: <Boxes {...icon} /> },
      { label: "Blocks", description: "Complete sections, ready to ship", icon: <PanelsTopLeft {...icon} /> },
      { label: "Templates", description: "Starter sites with every page", icon: <LayoutTemplate {...icon} /> },
      { label: "Themes", description: "Tune color, radius, and motion", icon: <Palette {...icon} /> },
    ],
    feature: {
      title: "What's new in 2.4",
      description: "Site headers, footers, and hero sections.",
      image: { src: curvedFacade.src, alt: curvedFacade.alt },
    },
  },
  {
    value: "resources",
    label: "Resources",
    links: [
      { label: "Documentation", description: "Install, theme, and compose", icon: <BookOpen {...icon} /> },
      { label: "Guides", description: "Patterns for real product work", icon: <Route {...icon} /> },
      { label: "Changelog", description: "Every release, week by week", icon: <History {...icon} /> },
      { label: "Community", description: "Questions, answers, and showcases", icon: <MessagesSquare {...icon} /> },
    ],
  },
  { value: "pricing", label: "Pricing" },
  { value: "customers", label: "Customers" },
];

export const siteHeaderPageLabels: Record<string, string> = {
  product: "Product",
  resources: "Resources",
  pricing: "Pricing",
  customers: "Customers",
};
