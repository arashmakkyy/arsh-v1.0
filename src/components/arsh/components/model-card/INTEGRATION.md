# Model Card

A model details card where switching models rolls every price, limit and score in place, a token slider estimates monthly cost live, and benchmark tracks place every rival's mark by score. Compare crossfades to a side-by-side table against any rival with the better values marked, and the card never changes size.

## When to use

- The detail pane of a model picker, showing what the highlighted model can do and what it costs before someone selects it.
- Model pages in docs or a marketplace, with limits, prices and a quick benchmark read against close rivals.
- Settings where a team picks a default model and wants a side-by-side check against an alternative.

## When not to use

- Use a model picker to choose between many models; pair it with this card for the details.
- Use a context-window meter to show how full a live conversation's context is.
- Use a pricing table for plan pricing; this card shows per-token API prices.
- Do not use it for official benchmark leaderboards with many models.

## Installation

```bash
npx shadcn@latest add @arsh/model-card
```

Requires the Arsh foundation tokens and the `arsh-brand-icons` registry item (installed automatically as a registry dependency).

## Usage

```tsx
import { ModelCard, sampleModels } from "@/components/arsh/model-card";

export function ModelDetails({ current, onPick }) {
  const model = sampleModels.find((m) => m.id === current) ?? sampleModels[0];
  return (
    <ModelCard
      model={model}
      rivals={sampleModels}
      defaultMonthlyTokens={50_000_000}
      sample={false}
      selected={current === model.id}
      onSelect={(m) => onPick(m.id)}
      onCopyId={(id) => console.log("copied", id)}
    />
  );
}
```

Pass one shared pool as `rivals` when the model changes — the card filters out the current model, so benchmark tracks and compare choices stay stable while values roll.

## API reference

### ModelCard

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `model` | `ModelCardModel` | Opus 5.5 sample | `{ id, name, provider, mark?, summary?, modalities?, contextWindow?, maxOutput?, knowledgeCutoff?, pricing?, scores? }`. Token counts read compactly (1,000,000 → 1M). `knowledgeCutoff` is an ISO month (`"2026-03"` → Mar 2026). `pricing` is `{ input, output, cachedInput? }` per million tokens. `scores` maps benchmark ids to numbers. |
| `rivals` | `ModelCardModel[]` | sample pool | Other models placed on the benchmark tracks and offered in compare. The model itself is filtered out. Pass `[]` to hide Compare. |
| `benchmarks` | `ModelCardBenchmark[]` | SWE-bench, GPQA, Terminal-Bench | `{ id, name, shortName?, description?, max?, unit? }` in order. Only benchmarks the model has a score for are shown. |
| `view` / `defaultView` / `onViewChange` | `"details" \| "compare"` | `"details"` | Controlled or uncontrolled Compare view. |
| `compareWith` / `defaultCompareWith` / `onCompareWithChange` | `string` | first rival | Rival shown in the compare table. Clicking a rival's benchmark mark also picks it. |
| `defaultMonthlyTokens` | `number` | `100_000_000` | Estimator start volume; snaps to 1M, 5M, 10M, 25M, 50M, 100M, 250M, 500M or 1B. |
| `onMonthlyTokensChange` | `(tokens: number) => void` | – | Called as the volume slider moves. |
| `inputShare` | `number` | `0.75` | Share of volume billed at the input price. |
| `currency` | `string` | `"USD"` | ISO 4217 currency for prices. |
| `sample` | `boolean` | `true` | Labels prices and scores as sample data. Set `false` with real figures. |
| `loading` | `boolean` | `false` | Skeleton panel, Compare disabled, `aria-busy`. |
| `error` / `onRetry` | `string` / `() => void` | – | Error panel with an optional Retry button. The header still shows the model. |
| `onCopyId` | `(id: string) => void` | – | Called after Copy model id writes to the clipboard. |
| `onSelect` / `selected` / `selectLabel` | – | – | Adds a primary Use model / Selected button to the footer. |
| `labels` | `Partial<ModelCardLabels>` | English | Override any UI string, including modality names. |
| `className` / `style` | – | – | Applied to the root article. |

Exports: `ModelCard`, `sampleModels`, `sampleBenchmarks`, `DEFAULT_LABELS`, and the `ModelCardModel`, `ModelCardBenchmark`, `ModelCardView`, `ModelCardModality`, `ModelCardLabels`, `ModelCardProps` types.

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Tab | Compare switch, volume slider, each rival benchmark mark, then Copy model id and Use model. Hidden panels are inert. |
| Arrow keys / Page Up / Page Down / Home / End | On the volume slider, step through monthly volumes (RTL-mirrored). |
| Space / Enter | Toggle Compare, pick a rival mark to compare, copy the model id, or select the model. |
| Enter / Arrow Down, then arrows + Enter | Open the rival menu in compare view and pick a rival. Escape closes it. |

## Accessibility

- The card is an article labelled by the model name; specs and prices are description lists.
- Hovering or focusing a rival's benchmark mark previews that model's scores; the mark's label lists its scores and activating it opens compare against it.
- The compare table marks the better value with weight, a margin, and screen-reader "better" text — never color alone.
- Modality icons carry screen-reader names, with unsupported ones announced as "No audio" etc. and dimmed.
- A polite status region announces view and rival changes; loading sets `aria-busy`; errors use `role="alert"`. Inactive panels are inert and aria-hidden.
- Rolling numbers expose a single screen-reader value.

## Motion

- Details, compare, loading and error are stacked in one grid cell, so the card never changes size; panels crossfade in 200ms.
- Switching models crossfades text in place and rolls prices, cost and scores in tabular digit reels; benchmark marks glide to their new positions.
- Dragging the volume slider rolls the estimated cost live; the compare cost row follows the same volume.
- Reduced motion keeps every end state and drops travel: values change in place and the skeleton holds still.

## Responsive & RTL

- Fluid up to 640px and container-query driven, so it works in a narrow side pane as well as a page.
- Below a 480px card the card goes borderless, the header stacks with Compare at the top end, prices become three label/value columns, and spec values shrink. It holds at 320px without horizontal scroll.
- 100% logical properties: header, slider, benchmark tracks, compare columns and margins mirror under `dir="rtl"`, with Latin model names, ids and figures bidi-isolated.

## Notes for AI agents

- Use real figures from your model catalog and set `sample={false}`; the bundled data is a plausible October 2026 sample, not official pricing or results.
- Keep the summary to one short sentence; the header reserves one line and truncates longer text.
- Give scores for the same benchmark ids on the model and its rivals; missing values read as Not listed so rows never appear or disappear.
- Pass real provider marks (for example from `arsh-brand-icons`) as `mark`; the header screens them with halftone dots and benchmark tracks reuse them small. Never approximate a brand logo.
- Price cells read per million tokens. Omit `cachedInput` to show two price cells.
- For many models, render a compact picker and show one ModelCard for the highlighted model.
