# TL;DR Toggle

An article card with a Full, Summary and Key points switch and a length slider. Switching streams an AI summary in place of the article as the card's height springs to fit, and each key point links back to the paragraph it came from, which gets scrolled to and highlighted.

## When to use

- Offering a quick summary or key points above or in place of a long article, doc or report.
- Letting readers verify AI claims against the source, through key points that link back to paragraphs.
- Reading surfaces where people choose how much detail they want with a length control.

## When not to use

- Open-ended questions about content: use an answer or chat component instead.
- Short content under a couple of paragraphs, where a summary saves no time.
- Summaries of many documents at once: use a list or a digest layout instead of one card per item.

## Installation

```bash
npx shadcn@latest add @arsh/tldr-toggle
```

Installs the component files plus its registry dependency (`arsh-brand-icons` for the real model and source marks). The Arsh foundation tokens must already be present in the host app.

## Usage

```tsx
import { TldrToggle, type TldrSummarize } from "@/components/arsh/components/tldr-toggle";

// Stream from your route: newline-delimited JSON events,
// { type: "text", text } or { type: "point", source }.
const summarize: TldrSummarize = async function* ({ mode, length, targetWords, pointCount, article, signal }) {
  const response = await fetch("/api/tldr", {
    method: "POST",
    body: JSON.stringify({ mode, length, targetWords, pointCount, paragraphs: article.paragraphs }),
    signal,
  });
  const reader = response.body!.pipeThrough(new TextDecoderStream()).getReader();
  let buffer = "";
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += value;
    const lines = buffer.split("\n");
    buffer = lines.pop() ?? "";
    for (const line of lines) if (line) yield JSON.parse(line);
  }
};

export function PostSummary({ post }) {
  return (
    <TldrToggle
      article={{
        title: post.title,
        source: { name: "Engineering blog" },
        author: { name: post.author.name, avatar: post.author.avatar },
        date: post.date,
        paragraphs: post.paragraphs, // [{ id: "intro", text: "..." }, ...]
      }}
      summarize={summarize}
      onJump={(id) => track("tldr_jump", { id })}
    />
  );
}
```

With no props it summarizes a sample engineering post with a simulated model and opens the summary by itself once in view.

## API reference

### TldrToggle

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `article` | `{ title: string; paragraphs: { id: string; text: string }[]; source?: { name: string; mark?: ReactNode }; author?: { name: string; avatar?: string }; date?: string; readingTime?: string }` | `tldrSampleArticle` | The article to show and summarize. Paragraph ids are what key points link back to. readingTime is worked out at 230 words a minute when left out. An article with no paragraphs shows a quiet empty state. |
| `summarize` | `(request: TldrRequest) => AsyncIterable<TldrStreamEvent> \| Promise<string \| TldrKeyPoint[]>` | – | Produces the result. The request carries mode ("summary" \| "points"), length (1 to 5), targetWords (35 to 130), pointCount (3 to 7), the article and an AbortSignal that fires on Stop, Escape, a mode or length change, or unmount. Stream { type: "text", text } events for prose; for key points send { type: "point", source: paragraphId } before each point's text. A promise of the finished string or points also works: the card streams it in chunks itself. Leave it out to run the built-in simulation, which sends nothing. |
| `model` | `{ name: string; mark?: ReactNode }` | `Claude Haiku 5.5` with the real Claude mark | The model credited in the footer, with a 14px mark. |
| `mode` | `"full" \| "summary" \| "points"` | – | Controlled mode. Pair with onModeChange. |
| `defaultMode` | `"full" \| "summary" \| "points"` | `"full"` | Starting mode when uncontrolled. |
| `onModeChange` | `(mode: TldrMode) => void` | – | Called when the switch, a jump link or autoplay changes the mode. |
| `length` | `1 \| 2 \| 3 \| 4 \| 5` | – | Controlled length. Summaries aim for about 35, 60, 85, 100 and 130 words; key points return 3 to 7 items. |
| `defaultLength` | `1 \| 2 \| 3 \| 4 \| 5` | `2` | Starting length when uncontrolled. |
| `onLengthChange` | `(length: TldrLength) => void` | – | Called when a slider drag is released or a key moves it, not on every step, so each change makes one request. |
| `onComplete` | `(result: { mode; length; text: string; points?: TldrKeyPoint[]; words: number }) => void` | – | Called when a result finishes, for analytics or a server-side cache. Stopped and failed runs do not call it. |
| `onJump` | `(paragraphId: string) => void` | – | Called when a key point's jump link is used, before the card scrolls to the paragraph. |
| `autoPlay` | `boolean` | `true without summarize` | Opens the summary by itself once the card is half in view for a second, unless the reader has already touched the card. |
| `simulated` | `boolean` | `true without summarize` | Adds "Simulated, nothing was sent" to announcements and error text. Set it when you wrap simulateTldr yourself. |
| `labels` | `Partial<TldrLabels>` | English defaults | Override any UI string for localization. |
| `className` | `string` | – | Class on the root element. |

### simulateTldr

The simulation behind the preview, exported for prototypes and tests. It waits briefly, then streams the authored summary or key points for the sample article (or lead sentences of any other article) in 3 to 8 word chunks every 35ms. Nothing is sent anywhere. Options: `fail` throws after the thinking pause; `thinkMs` defaults to 700.

### streamResult

Turns a finished string or key point list into paced stream events, honoring the AbortSignal. Useful when a provider returns whole results but you still want the card to stream.

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Tab | Moves through the mode switch, the length slider, the key point jump links and the footer actions. |
| Arrow keys | On the mode switch, move between Full, Summary and Key points. On the slider, change the length by one step; each step makes one request. |
| Home / End | Jump to the first or last mode, or the shortest or longest length. |
| Enter / Space | On a jump link, switch to the article, scroll to its source paragraph, move focus there and highlight it. |
| Escape | Stops a running stream and keeps what arrived. |

## Accessibility

- The card is an article with the title as a heading. The mode switch is a labelled group of pressed buttons, the length is a slider whose spoken value is the target ("~60 words", "4 points"), disabled in Full mode.
- A polite live region announces each run once ("Summarizing with Claude Haiku 5.5", "Summary ready, 58 words", "4 key points ready", "Stopped"), never the streamed chunks. With the simulation it adds "Simulated, nothing was sent".
- The card is aria-busy while a result streams. Failures render as an alert with the message and a Try again button.
- Jump links are named after their point ("Jump to paragraph 3: Partial bootstrapping loads..."), and the jump moves focus to the highlighted paragraph so screen reader and keyboard users land where the eye does.
- Status is never color alone: done, stopped and failed each pair an icon with a word, and key points tick from a dashed circle to a check.

## Motion

- The body's height follows its content on one critically damped spring (visualDuration .26, no bounce), whether a view swaps or text streams in. A container resize cuts straight to the new height.
- Views swap with a single crossfade. Streamed chunks of 3 to 8 words arrive every 35ms and only fade in over 140ms. A cached result appears whole, with no fade.
- Thinking lasts about 0.7s with a calm pulse on its label; the footer's Writing label pulses while text arrives.
- A jump waits for the height to settle, scrolls smoothly to the paragraph and fades a highlight in and out.
- Reduced motion drops the height spring, the chunk fades, smooth scrolling and the icon transitions; every end state and the highlight remain.

## Responsive & RTL

- The card fills its container up to 680px. Below 520px the length slider moves under the mode switch at full width; below 440px the padding steps from 24px to 16px.
- Footer labels stay on one line, the model name truncates first, and actions keep 32px targets.
- Works at 360px with no horizontal scroll; long titles wrap and balance.
- Layout uses logical properties throughout, so RTL mirrors cleanly; Latin sample text is bidi-isolated and keeps its reading order, and arrow keys mirror with direction.

## Notes for AI agents

- Use it where people read long content inside a product: blog posts, docs pages, release notes, tickets, research reports or support articles.
- Give paragraphs stable ids and have the model return the id each key point came from, so jump links land on the right paragraph.
- Pass length to the model as targetWords or pointCount rather than a vague word like "short".
- Stream when the provider streams; return a promise when it does not, and the card paces it.
- Without summarize the card runs a simulation and says so in its announcements; never ship that to production.
