# AI Insight Card

> A KPI card that explains itself. Explain streams a short reason for the change and ranks three drivers with contribution bars. A trend annotation lights up on the sparkline as each driver is read, and follow-up chips ask the next question in place.

- Type: Block
- Access: Pro
- Dependencies: `lucide-react`, `motion`
- Registry dependencies: `arsh-brand-icons`, `arsh-motion-tokens`

## When to use

- A dashboard KPI where readers ask why it moved, such as net revenue, MRR, signups or churn.
- Weekly business reviews and finance dashboards that want an explanation next to the number.
- Products adding AI analysis to existing analytics without a separate chat.

## When not to use

- Open-ended questions across many tables; use an ask-your-data block instead.
- A plain number with no explanation; use a metric or stat card.
- Dense multi-series charts; use a full chart component.

## Installation

```bash
npx shadcn@latest add @arsh/ai-insight-card
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout. Installing this item also installs the shared `arsh-brand-icons` logo library and `arsh-motion-tokens` presets it imports.

## Usage

```tsx
import { AiInsightCard } from "@/components/arsh/blocks/ai-insight-card";

export function RevenueCard({ metric }) {
  return (
    <AiInsightCard
      metric={metric}
      followUps={[{ id: "plan", label: "Break down by plan" }]}
      explain={async ({ metric, followUp, signal }) => {
        const res = await fetch("/api/insights/explain", {
          method: "POST",
          body: JSON.stringify({ metric: metric.label, followUp: followUp?.id }),
          signal,
        });
        if (!res.ok) throw new Error("The analysis service did not respond.");
        return res.json(); // { segments: [{ text, driver? }], drivers: [{ id, label, delta, point }] }
      }}
    />
  );
}
```

With no props it plays a sample net-revenue week and loops Explain plus both follow-ups until the reader interacts.

## API reference

- `metric`: label, period, value, previous, comparison label, current and previous series, point (tooltip) labels, legend labels, an optional `format` function and `lowerIsBetter` to flip delta colors for churn or cost metrics.
- `insight`: the local answer for Explain — text segments (a segment with `driver` lights up that driver) and up to three ranked drivers, each with a signed delta and the series index its annotation marks.
- `followUps`: chips under the answer; each has an id, a label and an optional local insight. The chip showing its answer reads as pressed.
- `explain({ metric, followUp, signal })`: fetch a real answer and resolve with the full insight; the card streams it in word chunks and syncs the annotations. The signal aborts on Stop, Hide or a new question; a rejection shows an error row with Retry.
- `onExplain(followUp?)`: called when Explain is pressed (no argument) or a follow-up is picked.
- `autoPlay`: plays Explain and each follow-up on a loop while the card is on screen, until the reader interacts. Defaults to on without `explain`, off with it, and always off with reduced motion.
- `thinkingLabel`: shimmering status line while the answer is prepared.
- `source` / `model`: footer credits with an optional 14px mark; pass `null` to hide either. They default to Stripe billing and Claude Sonnet 5.5 with their real marks.
- `labels`: override the Explain, Stop, Hide, Retry and error strings.
- `className`: extra class on the card wrapper.

Write one text segment per driver, with `driver` set and in rank order, so the chart lights up as the reader reaches it. Drivers should add up to the change, ranked by absolute size, at most three.

## Notes for AI agents

- The panel opens on a critically damped spring; the answer streams 3–7 words every 34ms over reserved ghost text, so the card never grows while streaming.
- The chart is one inline SVG with two monotone paths; annotations are positioned spans. Arrow keys step through points with a live-region readout; touch scrubs only while the finger is down.
- Below 460px card width the card goes borderless, the legend hides and contribution bars shorten; follow-up chips wrap.
- Full keyboard access, polite live-region announcements (simulated answers say so), signed deltas as well as color, logical RTL layout and reduced-motion end states are built in.
