import { CreditCard, FolderOpen, Plug, Rocket, Shield, Users, Wrench } from "lucide-react";
import type { HelpCategory } from "../types";

const icons: Record<string, typeof Rocket> = {
  start: Rocket,
  billing: CreditCard,
  team: Users,
  integrations: Plug,
  security: Shield,
  troubleshooting: Wrench,
};

/** Monochrome line icon, inline with its label — no tinted tile. */
export function CategoryIcon({ category, size = "size-4" }: { category: HelpCategory; size?: string }) {
  const Icon = icons[category.icon] ?? FolderOpen;
  return <Icon aria-hidden className={`${size} shrink-0`} />;
}
