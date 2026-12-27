# Onboarding Checklist

> A getting started checklist for a new account or workspace. The ring and count follow every check, finished steps strike through and fold into a completed row that opens again, and the next step opens and takes focus.

- Type: Component
- Access: Pro
- Dependencies: `lucide-react`, `motion`, `tailwind-merge`
- Registry dependencies: `arsh-motion-tokens`

## When to use

- Use Onboarding Checklist when you need a getting started checklist for a new account or workspace. The ring and count follow every check, finished steps strike through and fold into a completed row that opens again, and the next step opens and takes focus.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid Onboarding Checklist when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/onboarding-checklist
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import { OnboardingChecklist } from "@/components/arsh/components/onboarding-checklist";

export function Example() {
  return (
    <>
      <OnboardingChecklist
        title="Set up your workspace"
        defaultCompleted={["invite"]}
        steps={[
          { id: "profile", title: "Complete your profile", description: "Add your name and avatar so teammates recognize you." },
          { id: "invite", title: "Invite a teammate", description: "Share the workspace with someone you work with." },
          {
            id: "project",
            title: "Create your first project",
            description: "Start from a template or an empty project.",
            actionLabel: "Create project",
            onAction: async () => {
              await new Promise((resolve) => window.setTimeout(resolve, 500));
            },
          },
          { id: "theme", title: "Pick a theme", description: "Choose an accent and light or dark mode." },
        ]}
      />
    </>
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `string` | required | Required value. |
| `doneTitle` | `string` | optional | Title once every step is done. |
| `steps` | `OnboardingStep[]` | required | Required value. |
| `defaultCompleted` | `string[]` | optional | Optional configuration value. |
| `onCompletedChange` | `(completed: string[]) => void` | optional | Optional configuration value. |
| `defaultHidden` | `boolean` | optional | Optional configuration value. |
| `onHiddenChange` | `(hidden: boolean) => void` | optional | Optional configuration value. |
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

- Import OnboardingChecklist from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
