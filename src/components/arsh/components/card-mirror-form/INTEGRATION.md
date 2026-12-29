# Card Mirror Form

A payment form where typing mirrors live onto a realistic card that flips to show the security code when that field is focused, with brand detection animating the material and network logo.

## When to use

- A consumer checkout, subscription upgrade, or add payment method screen where a memorable, tactile card entry builds trust.
- Fintech and card issuing products that want to preview a card as it is entered.

## When not to use

- Use your payment provider's hosted fields when PCI scope must stay off your page; this form handles raw card data in the browser.
- Use plain inputs in dense admin tools where a large card preview would crowd the task.

## Installation

```bash
npx shadcn@latest add @arsh/card-mirror-form
```

## Usage

```tsx
import { CardMirrorForm } from "@/components/arsh/components/card-mirror-form";

export function Checkout({ charge }: { charge: (token: string) => Promise<void> }) {
  return (
    <CardMirrorForm
      title="Pay Northwind Studio"
      submitLabel="Pay $48.00"
      onSubmit={async (card) => {
        const token = await tokenize(card); // your payment provider
        await charge(token);
      }}
    />
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `string` | `"Pay with card"` | Heading above the fields. Empty string leaves it out; the form is then named "Card details". |
| `issuer` | `string` | `"Fieldnote"` | Printed at the start of the card front and the start of the back. |
| `submitLabel` | `string` | `"Pay $48.00"` | Submit button text. Put the amount in it. |
| `pendingLabel` | `string` | `"Processing"` | Shown with a spinner while the promise returned from `onSubmit` is pending. |
| `successLabel` | `string` | `"Paid"` | Shown with a check once the payment succeeds. |
| `namePlaceholder` | `string` | `"Your name"` | Printed on the card until a name is typed. |
| `defaultValues` | `Partial<{ number; name; expiry; cvc }>` | – | Initial values. Spaces in the number are ignored; expiry takes MMYY digits or "MM / YY". |
| `onSubmit` | `(card: CardMirrorSubmit) => void \| Promise<unknown>` | – | Called with the validated card: number, name, month, year, cvc, brand, last4. Return a promise for pending, success, and error states; a rejection shows its message under the button. Without it, a simulated payment resolves after 1.2s. |
| `onBrandChange` | `(brand: CardBrand) => void` | – | Called when the detected network changes: "visa", "mastercard", "amex", "discover", or "unknown". |
| `testCards` | `CardMirrorTestCard[]` | – | Sample cards shown as buttons under the fields. Choosing one types it into the form field by field. Test mode and demos only. |
| `maskNumber` | `boolean` | `true` | Rolls the middle digits on the card into dots while the number field is not focused. |
| `tilt` | `boolean` | `true` | Tilts the card toward a mouse pointer and moves the light across it. Off with reduced motion. |
| `speed` | `number` | `1` | Typing speed multiplier for test cards. |
| `accent` | `string` | – | Color of the lens around the focused printed field. Defaults to the accent token. |
| `className` | `string` | – | Extra class on the root element. |
| `style` | `CSSProperties` | – | Inline styles on the root element. |

## Keyboard interactions

- Tab through the four fields; focusing the security code flips the card (American Express stays on the front and frames the four digit code).
- The number and expiry fields advance to the next field once complete.
- Submitting with errors focuses the first invalid field.

## Accessibility

- A real form with four labeled inputs using the `cc-number`, `cc-name`, `cc-exp`, and `cc-csc` autocomplete tokens and numeric input modes.
- The card is a visual mirror hidden from assistive technology; everything it shows is in the inputs. Tapping a printed field focuses its input.
- Errors appear once a field is left or the form is submitted, sit in the label row so nothing shifts, and are tied to inputs with `aria-invalid` and `aria-describedby`.
- A polite live region announces the detected network, the pending label, and the success label with brand and last four digits. A declined payment is announced with `role="alert"`.

## Motion

- Digits drop into their printed slots as they are typed; the number regroups itself when the network changes (4 4 4 4, or 4 6 5 for American Express).
- Brand detection wipes the new material across the card from the logo corner while the network logo springs in.
- The flip is a spring on the Y rotation; dragging spins the card and it settles on the nearer face; hover tilts it toward the pointer.
- Reduced motion shows each state immediately and disables tilt.

## Responsive & RTL

- The component sizes itself from its own width: the card sits above the form below 720px and beside it above.
- Everything printed on the card is sized in card width units, keeping ID-1 proportions from 280px to 440px wide.
- Expiry and security code share a row at every width. The form uses logical properties and mirrors in RTL; the printed card keeps its physical layout.

## Notes for AI agents

- Never send raw card numbers to your own server. Tokenize with your payment provider inside `onSubmit` and return that promise.
- Pass `testCards` only in test mode. Declines come from the promise you return.
- The issuer name is printed on the card, so use your product or bank name there.
- Keep the amount in `submitLabel`.
