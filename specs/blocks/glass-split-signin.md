# Glass split sign in

> A split sign in card with a high quality Cycles render of fanned clear glass panes over soft blue-violet, coral and amber fields, a testimonial and a complete email, password and provider form.

- Type: Block
- Page: https://uiarc.dev/components/blocks/glass-split-signin
- Markdown: https://uiarc.dev/components/blocks/glass-split-signin/markdown

- Access: Arc Pro
- Registry id: `glass-split-signin`
- Source file: `registry/blocks/glass-split-signin/glass-split-signin.tsx`
- Built from: Button (registry/components/button), motionTokens (@/lib/motion-tokens), lucide-react (Eye, EyeOff, Check, AlertCircle), Simple Icons Google and GitHub marks (CC0), Arc sample avatar (sofia-ramirez), Blender 5.3 Cycles render, scene at /private/tmp/claude-501/-Users-elia-code-uiarc/25b06674-a712-4fef-a8a8-c639a97a63bc/scratchpad/blender/glass-split-signin/scene.py

Use GlassSplitSignin for a product sign in page that pairs one premium visual with a plain, trustworthy form. Pass `onSignIn` and `onProvider`; throw an Error from either to show its message under the password, and a successful sign in crossfades to a signed in state with a drawn tick. Copy `public/media/blender/glass-split-signin/` into your public folder, or pass your own light and dark portrait renders through `image` and `imageSize`, keeping a calm lower left for the quote.

## When to use

- A product sign in or sign up page that wants one premium visual beside a plain, trustworthy form.
- Auth screens where a testimonial or product line helps returning and new users alike.

## When not to use

- A sign in inside a modal or a narrow column: use a plain form without the render half.
- Enterprise SSO only flows with no email and password: trim providers and fields or use a simpler card.

## Installation

Glass split sign in is part of Arc Pro. The live preview is public; the source and install command need Pro.

### CLI with a Pro token

1. Create a token in your account and set it in the environment (or `.env.local`). Never commit it.

```bash
export ARC_PRO_TOKEN=arc_pro_...
```

2. Add the Pro registry to `components.json`:

```json
{
  "registries": {
    "@uiarc": "https://uiarc.dev/r/{name}.json",
    "@uiarc-pro": {
      "url": "https://uiarc.dev/r/pro/{name}.json",
      "headers": {
        "Authorization": "Bearer ${ARC_PRO_TOKEN}"
      }
    }
  }
}
```

3. Install:

```bash
npx shadcn@latest add @uiarc-pro/glass-split-signin
```

### Manual

Signed-in Pro members can copy the source from the Manual tab on the docs page.

- Plans: https://uiarc.dev/pricing
- Create a Pro token: https://uiarc.dev/account#pro-access
- Setup guide: https://uiarc.dev/docs/ai#pro-access

## Usage

```tsx
import { GlassSplitSignin } from "@/components/arc/blocks/glass-split-signin/glass-split-signin";

// The renders are static files, not part of the install. Copy public/media/blender/glass-split-signin/ into your
// public folder, or pass your own light and dark images (portrait, around 5:6, with a calm lower left for the quote).
export function SignInPage() {
  return (
    <GlassSplitSignin
      brand="Halden"
      onSignIn={async ({ email, password }) => {
        const response = await fetch("/api/session", { method: "POST", body: JSON.stringify({ email, password }) });
        if (!response.ok) throw new Error("That email and password don't match.");
      }}
      onProvider={provider => { window.location.href = `/auth/${provider}`; }}
      onForgotPassword={() => fetch("/api/reset", { method: "POST" })}
    />
  );
}
```

## API reference

### GlassSplitSignin

A split sign in card. One half is a full bleed Blender Cycles render of four clear glass panes fanned into the panel's top right corner, cropped hard by the panel's own edges, in front of soft blue-violet, coral and amber colour fields that the glass refracts, with a testimonial over the calm lower left. The other half is a clean sign in form: Google and GitHub buttons with Simple Icons marks, email, password with a show and hide toggle, forgot password, inline validation, a server error and a signed in state. Light and dark renders are separate, each opaque and full bleed: airy pastels in light, deeper and moodier tones in dark.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `brand` | `string` | `"Halden"` | Product name next to the mark, also used in the footnote. |
| `logo` | `ReactNode` | – | Your own logo. Defaults to the Halden layered panes mark. |
| `title` | `ReactNode` | `"Sign in to Halden"` | Heading, set in Geist at 28px. |
| `description` | `ReactNode` | – | One line under the heading. |
| `defaultEmail` | `string` | `"maya@northwind.com"` | Prefilled email for a returning user. Pass an empty string for a blank field. |
| `providers` | `("google" \| "github")[]` | `["google", "github"]` | Provider buttons above the form, in order. Pass [] to hide them and the divider. |
| `quote` | `ReactNode \| null` | – | Testimonial over the render from 760px. Pass null to hide it. |
| `author` | `{ name: string; role: string; avatar?: string }` | – | Who said it. avatar is an Arc sample person id. |
| `onSignIn` | `(credentials: { email: string; password: string }) => void \| Promise<void>` | – | Signs in after client validation passes. Throw an Error to show its message under the password. Without it the preview simulates a 0.9s request that rejects the password "password" and accepts anything else of 8+ characters. |
| `onProvider` | `(provider: "google" \| "github") => void \| Promise<void>` | – | Starts a provider flow while its button shows a spinner, with the same error contract. Without it the preview simulates success. |
| `onForgotPassword` | `() => void` | – | Called by Forgot password?. The footnote confirms a reset link was sent. |
| `onCreateAccount` | `() => void` | – | Called by Create an account in the footnote. |
| `image` | `{ light: string; dark: string }` | `{ light: "/media/blender/glass-split-signin/glass-split-signin-light.webp", dark: "/media/blender/glass-split-signin/glass-split-signin-dark.webp" }` | Render paths per theme. The dark file shows under :root[data-theme="dark"]. |
| `imageSize` | `{ width: number; height: number }` | `{ width: 1280, height: 1536 }` | Intrinsic size of the renders. Portrait frames around 5:6 fill the panel; the image is pinned to the top right with object-fit: cover. |
| `imageAlt` | `string` | `""` | Alt text for the render. Empty by default because it is decoration beside the form. |
| `className` | `string` | – | Extra class on the section. |

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Tab | Moves through the provider buttons, email, Forgot password?, password, the show password toggle, Sign in and Create an account. |
| Enter | Submits the form from either field. |
| Enter / Space | On the show password toggle, switches the field between hidden and visible text. |

## Accessibility

- Fields have visible labels, email and current-password autocomplete, and aria-invalid with aria-describedby pointing at their error.
- Errors and the reset confirmation are announced through polite live regions; the signed in state is a status region.
- The show password toggle is a real button with aria-pressed and a label that names its next action.
- Provider buttons keep focus while busy and the other actions are disabled until the request settles.
- The render has empty alt text by default and only the render for the active theme is displayed.

## Motion

- Field errors open with the shared smooth spring and fade, and close faster on the exit ease, so the form grows without jumping.
- The form and the signed in state crossfade once with a 4px rise and 2px blur on the way in and a faster exit.
- The eye icon swaps with a short scale and fade; the toggle presses to 0.97.
- The signed in tick draws in once on a hairline ring, after the crossfade starts.
- Arc Button supplies the spinner and press feedback on Sign in and the provider buttons.
- Reduced motion keeps opacity only: no blur, rise, scale, press or tick draw.

## Responsive behavior

- From 760px the card splits in half, at least 720px tall, with the testimonial over the render's lower left.
- Below that the card is the form only, with a slim 112px render strip on top showing the middle of the stack; the testimonial hides.
- Typed text goes to 16px on phones so iOS never zooms on focus. Works down to 320px without horizontal scroll.

## Notes for AI

- The render is real Cycles glass: four thick bevelled panes (transmission 1, IOR 1.5, light dispersion, a faint cool absorption), lit by thin strip lights and given definition by black flags, both invisible to the camera and to rays through the glass.
- Behind the panes is an emissive backdrop of soft out of focus colour fields: blue-violet across the top right flowing into coral and amber lower down. The rims bend and split their edges, which is what makes the glass read. The lower left is a flat base tone, so the testimonial needs no scrim.
- The panes are pinned to the top right with object-position: 100% 0, so the panel's edges crop them at every width and only the calm lower left grows. Keep the quote in that corner.
- Halden, the testimonial and the sample email are placeholder content.

## Related

- [Login and sign up: Immersive](https://uiarc.dev/components/blocks/login/markdown): A glass magic link card over dusk photography that folds its envelope shut once sent.

## Guidance for AI tools

Blocks are complete, self-contained screens with sample data. Replace the sample data and connect the callbacks described above. Follow the declared prop types and do not invent props. Keep keyboard access, reduced motion support, and both light and dark themes intact when adapting it.

Full library index: https://uiarc.dev/llms.txt
