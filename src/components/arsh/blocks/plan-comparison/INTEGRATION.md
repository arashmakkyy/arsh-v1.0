# Plan Comparison

> A two-plan comparison table: pricing animates when the billing period changes, rows spring when shared features are filtered out, and selecting a plan highlights its column. Fully responsive down to narrow widths.

- Type: Block
- Access: Pro
- Dependencies: `lucide-react`, `motion`, `tailwind-merge`
- Registry dependencies: `button`, `segmented-control`, `switch`, `arsh-motion-tokens`

## When to use

- Use Plan Comparison when you need a two-plan comparison table: pricing animates when the billing period changes, rows spring when shared features are filtered out, and selecting a plan highlights its column. Fully responsive down to narrow widths.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid Plan Comparison when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/plan-comparison
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import { PlanComparison, type PlanComparisonFeature } from "@/components/arsh/blocks/plan-comparison";

const plans = [
  { id: "team", name: "Team", description: "For smaller teams", price: { monthly: 13, yearly: 10 } },
  { id: "studio", name: "Studio", description: "For work across teams", price: { monthly: 27, yearly: 22 } },
] as const;

const features: PlanComparisonFeature[] = [
  { label: "Active projects", values: { team: "Unlimited", studio: "Unlimited" }, shared: true },
  { label: "Shared workspaces", values: { team: "1 workspace", studio: "Unlimited" } },
  { label: "Guest reviewers", values: { team: "5 per project", studio: "Unlimited" } },
  { label: "Version history", values: { team: "30 days", studio: "Unlimited" } },
  { label: "Approval flows", values: { team: false, studio: true } },
  { label: "Custom roles", values: { team: false, studio: true } },
  { label: "Source exports", values: { team: true, studio: true }, shared: true },
  { label: "Support", values: { team: "Email", studio: "Priority email" } },
];

export function Example() {
  return (
    <div className="flex h-full w-full items-start justify-center overflow-auto bg-background p-6">
      <PlanComparison
        title="Room for the way you work"
        plans={plans}
        features={features}
        billingNotes={{ monthly: "Billed month to month", yearly: "Billed yearly, save up to 23%" }}
        priceNote="Prices in USD per seat. Yearly plans are billed annually."
      />
    </div>
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `string` | optional | Optional configuration value. |
| `description` | `string` | optional | Optional configuration value. |
| `plans` | `readonly [PlanComparisonPlan, PlanComparisonPlan]` | required | Exactly two plans are compared side by side. |
| `features` | `PlanComparisonFeature[]` | optional | Optional configuration value. |
| `billingOptions` | `PlanComparisonBillingOption[]` | optional | Optional configuration value. |
| `defaultBilling` | `string` | optional | Optional configuration value. |
| `billingNotes` | `Record<string, string>` | optional | Notes shown under the billing switch, keyed by billing option value. |
| `currency` | `string` | optional | Optional configuration value. |
| `includedLabel` | `string` | optional | Optional configuration value. |
| `notIncludedLabel` | `string` | optional | Optional configuration value. |
| `pricePeriodLabel` | `string` | optional | Optional configuration value. |
| `filterTitle` | `string` | optional | Optional configuration value. |
| `differencesLabel` | `string` | optional | Optional configuration value. |
| `priceNote` | `string` | optional | Optional configuration value. |
| `selected` | `string \| null` | optional | Controlled selected plan id, or omit for internal state. |
| `onSelect` | `(planId: string \| null) => void` | optional | Optional configuration value. |
| `className` | `string` | optional | Optional configuration value. |

## Keyboard interactions

- Follows native HTML and ARIA keyboard behavior for its interactive elements; focus states use the shared focus token.
- Tab moves focus through interactive controls in document order and Enter or Space activates the focused control where applicable.

## Accessibility

- Uses semantic HTML and ARIA attributes where the interaction requires them.
- Respects the shared focus ring tokens and remains legible across light, dark, and all eight accent presets.

## Motion

- Uses Motion with shared `motionTokens` presets and honors `useReducedMotion()` so spatial movement is replaced with instant or faded state changes.

## Responsive & RTL

- Built with logical utilities and logical CSS properties, so spacing, alignment, and directional motion mirror automatically under `dir="rtl"`.
- Uses fluid widths and container-aware layout so the item composes cleanly inside desktop, tablet, and mobile containers.

## Notes for AI agents

- Import PlanComparison from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- This is a data-driven block: pass your own content through its props; no sample data is bundled.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
