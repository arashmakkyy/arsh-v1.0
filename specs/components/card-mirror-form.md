# Card mirror form

> A payment form where typing mirrors live onto a realistic card that flips to show the CVV when that field is focused, with brand detection animating the logo.

- Type: Component (special)
- Access: Arc Pro
- Page: https://uiarc.dev/components/card-mirror-form
- Markdown: https://uiarc.dev/components/card-mirror-form/markdown
- Source file: `registry/components/card-mirror-form/card-mirror-form.tsx`
- Dependencies: motion, lucide-react
- Keywords: special, form, payment, card, new, credit card form, card input, payment form, checkout, card flip, cvv, cvc, brand detection, visa, mastercard, amex, 3d card, live preview

## When to use

- A consumer checkout, subscription upgrade, or add payment method screen where a memorable, tactile card entry builds trust.
- Fintech and card issuing products that want to preview a card as it is entered.

## When not to use

- Use your payment provider's hosted fields when PCI scope must stay off your page; this form handles raw card data in the browser.
- Use the checkout-live block for a full order summary with wallets, address, and tax.
- Use plain inputs in dense admin tools where a large card preview would crowd the task.

## Installation

Card mirror form is part of Arc Pro. The live preview is public; the source and install command need Pro.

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
npx shadcn@latest add @uiarc-pro/card-mirror-form
```

### Manual

Signed-in Pro members can copy the source from the Manual tab on the docs page.

- Plans: https://uiarc.dev/pricing
- Create a Pro token: https://uiarc.dev/account#pro-access
- Setup guide: https://uiarc.dev/docs/ai#pro-access

## Usage

```tsx
import { CardMirrorForm } from "@/components/arc/card-mirror-form/card-mirror-form";

export function Checkout({ charge }: { charge: (token: string) => Promise<void> }) {
  return <CardMirrorForm
    title="Pay Northwind Studio"
    submitLabel="Pay $48.00"
    onSubmit={async card => {
      const token = await tokenize(card); // your payment provider
      await charge(token);
    }}
  />;
}
```

## API reference

### CardMirrorForm

A card payment form mirrored live onto a realistic card. Each digit drops into its slot as it is typed, and the number regroups itself when the network changes (4 4 4 4 for Visa, 4 6 5 for American Express). Brand detection wipes a new material across the card from the logo corner (ink blue for Visa, warm black for Mastercard, brushed platinum for American Express, paper white for Discover) while the network logo springs in. A glass lens glides between the printed fields as focus moves, and the card flips to its back for the security code, or stays on the front and frames the four digit code for American Express. Hover tilts the card toward the pointer, dragging spins it and lands on the nearer face, and tapping a printed field focuses its input.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `string` | `"Pay with card"` | Heading above the fields. Pass an empty string to leave it out; the form is then named “Card details”. |
| `issuer` | `string` | `"Fieldnote"` | Printed top left on the front and bottom left on the back of the card. |
| `submitLabel` | `string` | `"Pay $48.00"` | Submit button text. Put the amount in it. |
| `pendingLabel` | `string` | `"Processing"` | Shown with a spinner and announced while the promise returned from onSubmit is pending. |
| `successLabel` | `string` | `"Paid"` | Shown with a check and announced with the brand and last four digits once the payment succeeds. |
| `namePlaceholder` | `string` | `"Your name"` | Printed on the card until a name is typed. |
| `defaultValues` | `Partial<{ number: string; name: string; expiry: string; cvc: string }>` | – | Initial values. Spaces in the number are ignored; expiry takes MMYY digits or “MM / YY”. |
| `onSubmit` | `(card: CardMirrorSubmit) => void \| Promise<unknown>` | – | Called with the validated card: number, name, month, year, cvc, brand, and last4. Return a promise to show the pending, success, and error states; a rejection shows its message under the button. Without it, a simulated payment resolves after 1.2s. |
| `onBrandChange` | `(brand: CardBrand) => void` | – | Called when the detected network changes: "visa", "mastercard", "amex", "discover", or "unknown". |
| `testCards` | `CardMirrorTestCard[]` | – | Sample cards shown as buttons under the fields. Choosing one types it into the form a digit at a time, moving focus field by field, so every animation plays. For test mode and demos only. |
| `maskNumber` | `boolean` | `true` | Rolls the middle digits on the card into dots while the number field is not focused. The input keeps the full number. |
| `tilt` | `boolean` | `true` | Tilts the card toward a mouse pointer and moves the light across it. Off with reduced motion. |
| `speed` | `number` | `1` | Typing speed multiplier for test cards. |
| `accent` | `string` | – | Color of the lens around the focused field. It is mixed with the card ink so it reads on every material. Defaults to the accent. |
| `className` | `string` | – | Extra class on the root element. |
| `style` | `CSSProperties` | – | Inline styles on the root element. |

## Accessibility

- A real form with four labeled inputs using the cc-number, cc-name, cc-exp, and cc-csc autocomplete tokens and numeric input modes, so browsers and password managers fill it.
- The card is a visual mirror and is hidden from assistive technology; everything it shows is in the inputs. Tapping a printed field only focuses the matching input.
- Errors appear once a field is left or the form is submitted, sit in the label row so nothing shifts, and are tied to their inputs with aria-invalid and aria-describedby. Submitting with errors focuses the first invalid field.
- A polite live region announces the detected network (“Visa detected”), the pending label, and the success label with the brand and last four digits. A declined payment is announced with role="alert".
- Keyboard only: Tab through the fields; focusing the security code flips the card. The number and expiry fields advance to the next field once complete and valid. The caret stays beside the digit it followed when the number is reformatted.
- Pointer focus draws no ring; keyboard focus shows Arc's shared focus ring. The focused input gets a strong border and the lens on the card follows it.

## Motion

- One rAF loop steps every spring and writes transforms, opacity, clip paths, and SVG rect attributes straight to the DOM, only when a value changed. React renders once per keystroke, never per frame.
- Digits drop into their slots from above with a little give while the placeholder dot sinks away; deleting reverses it. When the brand changes, every slot glides to its new group position on a morph spring.
- Brand detection wipes the new material over the old one as a circle growing from the logo corner, while the print eases to the new ink and the logo rises and scales into place.
- The flip is a spring on the Y rotation with slight overshoot; the card lifts toward the viewer at the edge-on point and its shadow narrows with the projected width. Reversing mid flip continues from the current angle and velocity.
- Dragging spins the card directly under the finger; on release the throw is projected and the card settles on the nearer face, which then holds until focus moves to another field.
- Mouse hover tilts the card a few degrees toward the pointer and moves a soft light across the material.
- The loop sleeps once everything settles, and stops off screen and in hidden tabs. Reduced motion shows each state immediately: the card faces front or back, the materials and logos swap, the digits appear, and hover tilt is off.

## Responsive behavior

- The component sizes itself from its own width with container queries: the card sits above the form below 720px and beside it above.
- Everything printed on the card is sized in card width units, so the card keeps its ID-1 proportions and print layout from 280px to 440px wide.
- Vertical page scroll works over the card on touch; only horizontal drags spin it. Expiry and security code share a row at every width.

## Performance

- About 60 small elements are written by the loop, all transforms and opacity except the material clip path during a brand change and four SVG attributes for the lens.
- Written values are cached, so settled frames touch nothing and the loop stops.

## Notes for AI

- Use it for a checkout or add card step where the card itself is part of the brand moment. Keep the amount in submitLabel.
- Never send raw card numbers to your own server. Tokenize with your payment provider inside onSubmit and return that promise.
- Pass testCards only in test mode. The component treats 4000 0000 0000 0002 like any other number; declines come from the promise you return.
- The issuer name is printed on the card, so use your product or bank name there, not a real card issuer you are not.

## Related

- [Wallet stack](https://uiarc.dev/components/wallet-stack/markdown): Fan a stack of cards and lift one out to see its activity.
- [Slide to confirm](https://uiarc.dev/components/slide-to-confirm/markdown): A slide-to-confirm control. The thumb pulls a liquid fill behind it and makes the track swell. It snaps back on a spring if released early. Past the threshold, the track draws into the thumb and the chevron morphs into a success check, with pending and error states.
- [Payment flow](https://uiarc.dev/components/payment-flow/markdown): A card tap goes to a processor, then the network, then the bank and back with authorization, then settlement; each hop lights up with a status label and the amount travels as a chip.
- [OTP input](https://uiarc.dev/components/blocks/otp-input/markdown): A six digit verification flow with paste support and keyboard navigation.

## Also in surfaces

- [Sheet stack](https://uiarc.dev/components/sheet-stack/markdown): Nested sheets that stack with depth, drag to dismiss, and become stacked dialogs on wide screens.
- [Control center](https://uiarc.dev/components/control-center/markdown): Workspace quick settings: tiles that morph into detail, a duration dial, and rubber-banded meters.
- [Holo card](https://uiarc.dev/components/holo-card/markdown): A member card that tilts toward you with a holographic foil and flips to its back.
- [Card to article](https://uiarc.dev/components/card-to-article/markdown): Story cards that open into full articles with one seamless morph and shrink back into their exact slot when dragged down.
- [Link unfurl](https://uiarc.dev/components/link-unfurl/markdown): A composer where pasting a URL shows a loading shimmer on the link, then unfurls it into a rich preview card with title, image and favicon in one morph, which can be collapsed back to the inline link or removed.

## Guidance for AI tools

Card mirror form: A payment form where typing mirrors live onto a realistic card that flips to show the CVV when that field is focused, with brand detection animating the logo. Follow the declared prop types and do not invent props. Keep keyboard access, reduced motion support, and both light and dark themes intact when adapting it.

Full library index: https://uiarc.dev/llms.txt
