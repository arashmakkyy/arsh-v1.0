# Link unfurl

A composer where pasting a URL shows a loading shimmer on the link, then unfurls it into a rich preview card with title, image and favicon in one morph, which can be collapsed back to the inline link or removed.

## When to use

- A message or comment composer where pasted links should show what they point to before sending.
- Product marketing that shows how a chat or notes app handles links.

## When not to use

- Use hover-card to preview a link someone reads, not writes.
- Use mention-input when the tokens are people or records rather than web links, and rich-text-editor for long formatted documents.

## Installation

```bash
npx shadcn@latest add @arsh/link-unfurl
```

Installs the component files plus the shared `arsh-brand-icons` marks used by the built-in samples. The Arsh foundation tokens must already be present in the host app.

## Usage

```tsx
import { LinkUnfurl, type LinkUnfurlPreview } from "@/components/arsh/components/link-unfurl";

export function ChannelComposer({ channel, post }: { channel: string; post: (text: string) => Promise<void> }) {
  return (
    <LinkUnfurl
      label={`Message #${channel}`}
      placeholder={`Message #${channel}`}
      defaultValue=""
      samples={[]}
      autoPlay={false}
      resolve={async (url, signal) => {
        const res = await fetch(`/api/unfurl?url=${encodeURIComponent(url)}`, { signal });
        return res.ok ? ((await res.json()) as LinkUnfurlPreview) : null;
      }}
      onSend={(message) => post(message.text)}
    />
  );
}
```

## API reference

### LinkUnfurl

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | `"Message #lisbon-offsite"` | Accessible name of the message field. |
| `placeholder` | `string` | `"Message #lisbon-offsite"` | Shown while the message is empty. |
| `defaultValue` | `string` | `"Found a place for the offsite, take a look"` | Starting text of the message. |
| `samples` | `LinkUnfurlPreview[]` | built-in samples | Sample links offered as buttons under the field; the built-in resolver answers with their previews. Once a sample is in the message its button shows or collapses its card. Pass an empty array to hide them. |
| `resolve` | `(url: string, signal: AbortSignal) => Promise<LinkUnfurlPreview \| null>` | – | Fetches the preview for a pasted address, usually from your own unfurl endpoint. Return null when there is none; the link then stays in the text without a card and can be clicked to try again. Without it, samples resolve by address and other links get a plain preview built from the address after a simulated fetch. |
| `autoExpand` | `boolean` | `true` | Unfurls a card as soon as its preview resolves. When false the link only gains its favicon and title, and opens on click. |
| `autoPlay` | `boolean` | `true` | Pastes the first sample the first time the composer scrolls into view, unless someone has already interacted. |
| `speed` | `number` | `1` | Multiplier for the morph and the simulated fetch. |
| `paused` | `boolean` | `false` | Opens and folds cards instantly without the morph and turns autoplay off. |
| `accent` | `string` | – | Color of an unfurled link and its tie to its card. Defaults to the accent token. |
| `sendLabel` | `string` | `"Send message"` | Accessible name of the send button. |
| `onSend` | `(message: LinkUnfurlMessage) => void \| Promise<unknown>` | – | Called on Enter or the send button with the text (links written out as addresses) and the resolved previews. Return a promise to hold the composer while it is pending; a rejection shows its message under the composer. On success the composer clears and the button confirms with a check. |
| `className` | `string` | – | Extra class on the root element. |
| `style` | `CSSProperties` | – | Inline styles on the root element. |

`LinkUnfurlPreview` is `{ url, site, title, description?, image?, imageAlt?, favicon?, duration? }`. `favicon` accepts an image URL or a rendered square brand mark; `duration` renders a media-length badge over the image.

## Keyboard interactions

- Enter sends, Shift+Enter adds a line, Alt+Enter shows or collapses the preview of the link before the caret.
- Every card has a named collapse button and a named remove button, and its title is a real link.
- Pasting inserts plain text; a pasted or typed address (followed by a space) becomes an atomic link that deletes as one unit.

## Accessibility

- The message is a contenteditable element with `role="textbox"`, `aria-multiline`, a label, and a description of its keys.
- A folded card is removed from the tab order, so only open previews are reachable.
- A polite live region announces a link being added and loading, the preview opening with its site and title, collapsing, removal, a failed preview, and the sent message. Send errors use `role="alert"`.
- Loading is shown by the sweep and by muted text and a globe instead of a favicon, and announced, never by color alone.
- Pointer focus draws no ring; keyboard focus shows the shared focus ring.

## Motion

- The card is clipped to the rectangle of its inline link and unrolls from it, width first and height after, while the lane below grows on the same spring so the toolbar glides instead of jumping.
- When a preview resolves, the title rolls up and the favicon pops in.
- Collapsing runs the same path backwards on a quicker spring. Dragging a card up by its header folds it with the pointer; releasing past the threshold or with an upward flick folds it, otherwise it springs back.
- Reduced motion and `paused` open and fold cards instantly and show a still tint instead of the sweep.

## Responsive & RTL

- The composer sizes itself from its own width with container queries: padding steps up from 560px, and the Try label hides below 360px so the sample buttons and send button stay on one row.
- Cards are at most 400px wide and fill narrower composers; links truncate at 16em with the full title in the card and the accessible name.
- Layout uses logical properties throughout; Latin link titles and sample names are bidi-isolated so punctuation trails correctly in RTL.
- On touch only the card header drags, so the page still scrolls over the card body and image.

## Notes for AI agents

- Use it in chat, comments, and notes where links are shared and a preview helps people decide whether to open them.
- Unfurl on your server (Open Graph and oEmbed) and return site, title, description, image, and favicon through `resolve`. Honor the abort signal; it fires when the link is removed or the message is sent.
- The favicon slot in the link and the card are aligned on purpose; keep favicons square.
- Brand marks in the samples are sample content, not endorsements.
