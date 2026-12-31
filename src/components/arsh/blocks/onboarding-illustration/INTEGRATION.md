# Onboarding Illustration

A compact onboarding card whose line illustration morphs from folder to files, team, and badge across four steps, with back and next buttons, step dots, and a Get started action.

## When to use

- A short first-run dialog in a document or workspace product.
- Onboarding with three or four steps that each need a simple picture.

## When not to use

- Use an onboarding checklist for tasks people complete over time.
- Use a feature illustration for a feature section on a marketing page.

## Installation

```bash
npx shadcn@latest add @arsh/onboarding-illustration
```

Requires the Arsh foundation tokens and `arsh-motion-tokens` (installed automatically as a registry dependency).

## Usage

```tsx
import { OnboardingIllustration } from "@/components/arsh/blocks/onboarding-illustration";

export function FirstRun() {
  return (
    <div role="dialog" aria-label="Welcome">
      <OnboardingIllustration onGetStarted={() => createWorkspace()} />
    </div>
  );
}
```

## API reference

### OnboardingIllustration

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Extra classes merged onto the card root. |
| `labels` | `Partial<OnboardingIllustrationLabels>` | English defaults | Override button, dot, and aria copy. |
| `onGetStarted` | `() => void` | — | Called when the final Get started action is pressed. |

The four steps, their copy, and the morphing scenes are built in. Skip jumps to the final step.

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Arrow Left / Right | Go to the previous or next step. |
| Tab / Shift+Tab | Move through Skip, the step dots, Back, and Next. |
| Enter / Space | Activate the focused control. |

## Accessibility

- The illustration is `role="img"` with a label describing the current scene.
- Step copy sits in a polite live region, so step changes are read out.
- Step dots are labelled buttons with `aria-current="step"` on the active step.
- Back is disabled on the first step.

## Motion

- The same seven line shapes morph between folder, files, team, and badge scenes on a gentle spring; the dashed trail and check mark fade with them.
- Copy cross-fades with a short directional slide.
- The illustration has a subtle pointer parallax for a mouse on hover-capable devices only.
- Reduced motion jumps to each scene without the morph or parallax.

## Responsive & RTL

- The card is fluid up to 440px. Below 440px container width, padding tightens, the Back label becomes icon-only, and the copy keeps a fixed minimum height so buttons do not jump.
- Layout uses logical properties throughout and mirrors cleanly in `dir="rtl"`; the illustration itself is not mirrored, and the action arrows flip.
- Light and dark themes plus all accent presets resolve from the foundation tokens; the stage tint and accent shapes lighten in dark mode.

## Notes for AI agents

- Use as a first-run dialog in a document or workspace product.
- Route `onGetStarted` to your workspace creation flow; the preview creates nothing.
- Override `labels` for localization instead of editing the component.
- Has no Arsh component dependencies beyond the motion tokens.
