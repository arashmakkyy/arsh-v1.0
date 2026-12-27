import { useState } from "react";
import { SiteFooter, type SiteFooterColumn, type SiteFooterLink, type SiteFooterVariant } from "../../components/arsh/blocks/site-footer";
import SegmentedControl from "../../components/arsh/components/segmented-control";

const columns: SiteFooterColumn[] = [
  { title: "Product", links: [{ label: "Components" }, { label: "Blocks" }, { label: "Templates" }, { label: "Pricing" }] },
  { title: "Resources", links: [{ label: "Documentation" }, { label: "Changelog" }, { label: "Guides" }, { label: "Figma kit", external: true }] },
  { title: "Company", links: [{ label: "About" }, { label: "Customers" }, { label: "Careers" }, { label: "Contact" }] },
];
const legal: SiteFooterLink[] = [{ label: "Privacy" }, { label: "Terms" }, { label: "Licenses" }];
const socials: SiteFooterLink[] = [{ label: "X", external: true }, { label: "GitHub", external: true }, { label: "LinkedIn", external: true }];
const variantOptions = [
  { value: "columns", label: "Columns" },
  { value: "minimal", label: "Minimal" },
  { value: "logo", label: "Logo" },
];

export function SiteFooterDemo() {
  const [variant, setVariant] = useState<SiteFooterVariant>("columns");
  const [last, setLast] = useState<string | null>(null);
  return (
    <div className="flex h-full w-full flex-col gap-4 overflow-auto bg-background p-6">
      <div className="flex justify-center">
        <SegmentedControl label="Footer layout" options={variantOptions} value={variant} onValueChange={(value) => setVariant(value as SiteFooterVariant)} />
      </div>
      <div className="rounded-panel border border-border bg-surface">
        <SiteFooter
          variant={variant}
          columns={columns}
          legal={legal}
          socials={socials}
          onNavigate={(link) => setLast(link.label)}
          newsletter={{
            title: "Get the monthly release notes",
            description: "One email a month. Unsubscribe anytime.",
            onSubscribe: async () => { await new Promise((resolve) => setTimeout(resolve, 500)); },
          }}
        />
      </div>
      <p className="text-center text-xs text-muted-foreground" aria-live="polite">{last ? `Opened ${last}` : ""}</p>
    </div>
  );
}
