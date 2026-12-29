# Response Feedback

A feedback control for AI replies where thumbs down opens an inline panel with reason chips and an optional note, thumbs up fills and asks what was good, and a submit shows a short thank-you before folding back into the row.

## When to use

- Collecting thumbs up and down on AI replies in a chat, copilot or search answer.
- Gathering structured reasons (inaccurate, unsafe) for model evaluation or support triage.
- Adding a message action row with copy and regenerate next to feedback.

## When not to use

- Star or numeric ratings of a product or session: use rating.
- General product feedback not tied to one reply: use feedback-morph.
- Long surveys with many questions: use a form or dialog.

## Installation

```bash
npx shadcn@latest add @arsh/response-feedback
```

Installs the item plus the `arsh-motion-tokens` and `arsh-brand-icons` bootstrap items. Requires the Arsh foundation tokens in the host app.

## Usage

```tsx
import { FeedbackActions, ResponseFeedback } from "@/components/arsh/response-feedback";

// The full reply card
<ResponseFeedback
  model={{ name: "Claude Opus 5.5" }}
  prompt={question}
  copyText={answerText}
  messageId={message.id}
  onFeedback={async (event, { signal }) => {
    await fetch("/api/feedback", { method: "POST", body: JSON.stringify(event), signal });
  }}
>
  <p>{answerText}</p>
</ResponseFeedback>

// Just the control, inside your own message row
<FeedbackActions
  messageId={message.id}
  defaultRating={message.rating}
  onFeedback={saveFeedback}
/>
```

With no props, `ResponseFeedback` renders a sample Claude Sonnet 5.5 answer with simulated feedback.

## API reference

### ResponseFeedback

An AI reply card: optional prompt bubble, model mark and name, the reply body and an action row with copy, optional regenerate and the thumbs feedback control. Accepts every `FeedbackActions` prop except `leading`.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `model` | `{ name: string; mark?: ReactNode }` | `{ name: "Claude Sonnet 5.5" }` | The model that wrote the reply. The mark is drawn at 16px and defaults to the real Claude mark. |
| `prompt` | `ReactNode \| null` | sample question | The person's message above the reply. Pass `null` to hide it. |
| `children` | `ReactNode` | sample answer | The reply body. Paragraphs, lists and inline code are styled. |
| `copyText` | `string \| null` | sample reply | Plain text for the copy action. Pass `null` to hide copy. |
| `onRegenerate` | `() => void` | – | Shows a regenerate action in the row. |

### FeedbackActions

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `leading` | `ReactNode` | – | Actions rendered before the thumbs, such as copy or regenerate. Use 16px icons in 32px buttons to match. |
| `onFeedback` | `(event: FeedbackEvent, context: { signal: AbortSignal }) => void \| Promise<void>` | – | Persists feedback. Fires with stage `"rating"` on every thumb press and stage `"details"` when reasons or a note are submitted. Reject to show the inline error and Try again; the signal aborts when the panel closes or the rating changes. Without it, sends are simulated. |
| `messageId` | `string` | – | Passed back on every event. |
| `rating` | `"up" \| "down" \| null` | – | Controlled rating. |
| `defaultRating` | `"up" \| "down" \| null` | `null` | Initial rating when uncontrolled. |
| `onRatingChange` | `(rating) => void` | – | Called on every rating change, including clearing. |
| `negativeReasons` | `string[]` | `["Inaccurate", "Not helpful", "Too long", "Unsafe", "Other"]` | Chips after a thumbs down. A chip labelled Other moves focus to the note and changes its placeholder. |
| `positiveReasons` | `string[]` | `["Accurate", "Easy to follow", "Good examples", "Saved me time"]` | Chips after a thumbs up. Pass `[]` to skip the follow-up row. |
| `allowComment` | `boolean` | `true` | Shows the optional note field after a thumbs down. |
| `commentPlaceholder` | `string` | `"Add details (optional)"` | Placeholder for the note field. |
| `commentMaxLength` | `number` | `1000` | Maximum note length. |
| `privacyNote` | `ReactNode` | `"Shares this reply for review"` | Quiet line next to Submit. Hidden below 400px of container width. |
| `thanksMessage` | `ReactNode` | – | Second line of the thank-you state. |
| `thanksDuration` | `number` | `1600` | How long the thank-you state holds, in ms. |
| `trailing` | `ReactNode` | – | Content pinned to the end of the row. |
| `disabled` | `boolean` | `false` | Disables the thumbs, e.g. while streaming. |
| `className` | `string` | – | Class on the root element. |
| `labels` | `Partial<ResponseFeedbackLabels>` | – | Override any UI string for i18n. |

`FeedbackEvent` is `{ messageId?, rating, stage, reasons, comment }`.

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Tab | Moves through copy, thumbs up and thumbs down, then into the open panel. |
| Enter / Space | Presses a thumb, toggles a reason chip, or activates Submit, Send, Skip and Cancel. Pressing the active thumb clears the rating. |
| Escape | Closes the open panel and returns focus to the thumb that opened it. The rating stays. |
| Cmd / Ctrl + Enter | Submits from the note field. |

## Accessibility

- Thumbs are toggle buttons with `aria-pressed` and labels Good response and Bad response; `aria-expanded` and `aria-controls` point at the panel while it is open.
- Reason chips are toggle buttons with `aria-pressed` inside a labelled group.
- A keyboard press on thumbs down moves focus to the first reason; a pointer press leaves focus where it is. After a keyboard submit, focus lands on the thank-you line and returns to the thumb when the panel folds.
- A polite live region announces rating changes, sending, the thank-you state, errors, and says when nothing was sent because the send is simulated.
- Errors show an icon and text next to the actions, and Submit becomes Try again.

## Motion

- The panel opens and closes on a bounce-free spring (0.24s visual duration) that animates measured height, with a 160ms opacity fade.
- Switching between the form and the thank-you line crossfades while the panel height springs to the new content.
- The filled thumb fades in over 160ms on top of the outline. Presses scale to .94 and release on a spring.
- Reduced motion: height changes cut instantly, the panel only fades, and press scales are dropped.

## Responsive & RTL

- The card is borderless below 400px of container width; the panel and chips wrap, so it holds at 360px without horizontal scroll.
- Below 400px the privacy note and Cancel give way (Close covers Cancel), so the error line and Try again always fit on one row.
- Chips grow to 32px tall on coarse pointers; the note field uses 16px text on narrow containers.
- Fully logical layout: the prompt bubble, action row, panel and footer mirror under `dir="rtl"`, and Latin model names stay bidi-isolated.

## Notes for AI agents

- Use `ResponseFeedback` for a single assistant reply with its actions; use `FeedbackActions` when you already render your own messages.
- Persist both stages: store the rating on stage `"rating"` (null means cleared) and attach reasons and the note on stage `"details"`. Always pass `messageId`.
- Throw or reject from `onFeedback` to show the error state; the component handles Try again and aborts stale calls through the signal.
- Set `disabled` while the reply is still streaming, so people rate the finished answer.
- Keep reason labels short (one or two words) so the chips stay on one or two lines at 360px.
