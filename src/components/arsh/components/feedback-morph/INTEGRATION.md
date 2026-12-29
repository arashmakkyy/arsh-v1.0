# Feedback morph

A feedback button that becomes a form, then a thank-you, in one shape.

## When to use

- Quick in-context feedback on a page or feature without interrupting the task.
- Mood plus note feedback where a five point scale is enough.

## When not to use

- Use a dialog with form fields when you need contact details, attachments, or required fields.
- Use rating for a standalone star score.
- Use popover for arbitrary anchored content.

## Installation

Install from the Arsh registry:

```bash
npx shadcn@latest add @arsh/feedback-morph
```

This pulls in `lucide-react`, `motion`, and the shared `arsh-motion-tokens`
bootstrap item. The Arsh foundation tokens (`foundation.css`) must already be
installed in the host app.

## Usage

```tsx
import { FeedbackMorph } from "@/components/arsh/feedback-morph";

export function PageFeedback() {
  return (
    <FeedbackMorph
      side="top"
      onSubmit={async ({ mood, message }) => {
        await fetch("/api/feedback", {
          method: "POST",
          body: JSON.stringify({ mood, message }),
        });
      }}
    />
  );
}
```

## API reference

### FeedbackMorph

A "Send feedback" pill that springs open into a small panel with mood faces
and a note, folds into a thank-you pill once sent, then back into the button.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | `"Send feedback"` | The pill's label. |
| `title` | `string` | `"How is it going?"` | Question at the top of the panel. |
| `moods` | `{ value: string; label: string; icon: ReactNode; prompt: string }[]` | `defaultFeedbackMoods` | Mood faces; five read best, three or more work. `prompt` replaces the placeholder once that mood is picked. |
| `placeholder` | `string` | `"Tell us what you think"` | Prompt in the empty note before a mood is picked. |
| `maxLength` | `number` | `500` | Character limit of the note. |
| `successLabel` | `string` | `"Thanks, we read every note"` | Text in the success pill. |
| `onSubmit` | `(feedback: { mood: string \| null; message: string }) => void \| Promise<unknown>` | – | Receives the note. Return a promise to hold the sending state; a rejection keeps the panel open with an error and the draft intact. |
| `resetAfter` | `number` | `3200` | Milliseconds the success pill stays before folding back into the button. |
| `side` | `"bottom" \| "top"` | `"bottom"` | Whether the panel grows down from the pill or up from it. |
| `align` | `"start" \| "center" \| "end"` | `"center"` | Horizontal anchor of the growing panel. |
| `labels` | `Partial<FeedbackMorphLabels>` | – | Overrides for internal strings (close, send, sending, hints, errors, announcements). |
| `className` | `string` | – | Class on the root element. |

`defaultFeedbackMoods` is exported for building custom scales from the
built-in five faces (Frustrated, Not great, Okay, Good, Love it).

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Arrow keys | Move between mood faces (selection follows focus). |
| Home / End | Select the first or last mood. |
| Cmd/Ctrl + Enter | Send the note from the textarea. |
| Escape | Fold the panel back into the pill, keeping the draft. |

## Accessibility

- The pill has `aria-haspopup="dialog"` and `aria-expanded`; the panel is
  `role="dialog"` labelled by its title.
- Moods form a `role="radiogroup"` of `role="radio"` buttons with a roving
  tabindex.
- Sending, errors, empty-send hints, and success are announced through a
  polite status region; the send button exposes `aria-keyshortcuts`.
- Inactive faces are inert, so keyboard and assistive tech only ever see the
  current shape.

## Motion

- One shape springs between pill, panel, and thank-you pill sizes; content
  fades in a beat behind the edge and a check mark draws itself on success.
- A mood highlight slides between faces, a character counter rolls, and an
  empty send shakes.
- Reduced motion keeps every state but lands transforms at once and uses
  short opacity fades.

## Responsive & RTL

- The panel is `min(22rem, 100vw - 3.5rem)`, so it fits phones; use `side`
  and `align` to keep it inside the viewport near edges.
- Mood buttons are 2.75rem targets, and hover highlights follow the mouse
  only.
- Layout uses logical properties throughout: the panel anchors, mood order,
  arrow-key direction, and footer mirror under `dir="rtl"`, and Latin text
  is bidi-isolated so punctuation stays trailing.
- Dark mode (`.dark` or `[data-theme="dark"]`) lifts the accent fill so the
  send button stays luminous with a white label.

## Notes for AI agents

- Use for quick in-context feedback where a dialog would interrupt the task.
- Return the fetch promise from `onSubmit` so the sending and error states
  work; pass custom `moods` to change the scale.
- The component overlays its panel from the pill's box (like a popover), so
  place it where the growing panel has room, or set `side="top"` near the
  bottom of the viewport.
