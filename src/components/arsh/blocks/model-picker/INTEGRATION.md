# Model Picker

A model picker in one quiet pill: open it to choose from featured models with a one-line note each, set the reasoning effort, or browse every other model by provider, and the pill swaps to your choice in place.

## When to use

- Choosing the model and effort for a chat, an agent or a playground.
- A default model setting with a short review of what the chosen model costs and how much context it takes.

## When not to use

- Comparing two models' answers side by side; use a model arena block.
- A full prompt box with attachments and tools; use a composer block with its own model chip.
- Choosing from a plain list of options with no descriptions; use a select or dropdown-menu component.

## Installation

```bash
npx shadcn@latest add @arsh/model-picker
```

## Usage

```tsx
import { ModelPicker } from "@/components/arsh/blocks/model-picker/model-picker";

export function ComposerModel({ model, setModel, effort, setEffort }) {
  return (
    <ModelPicker
      value={model}
      onValueChange={(id) => setModel(id)}
      effort={effort}
      onEffortChange={setEffort}
      featured={["claude-opus-5-5", "claude-sonnet-5-5", "claude-haiku-5-5"]}
      showSummary={false}
    />
  );
}
```

## API reference

### ModelPicker

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `models` | `PickerModel[]` | `sampleModels` | The catalog. Each model has id, name, provider, blurb, description, context, optional maxOutput, price { input, output } in USD per 1M tokens, optional released, tag, effort { levels, default } and mark. Anthropic prices in the sample are real; every other price and limit is a sample value. |
| `providers` | `PickerProvider[]` | `sampleProviders` | Providers in the order More models groups them, each { id, name, mark? }. A model without its own mark uses its provider's. |
| `featured` | `string[]` | four sample ids | Model ids listed at the top of the menu, in order. Every other model sits under More models. With your own models and no featured list, the first four are featured. |
| `value` | `string` | – | The chosen model id (controlled). |
| `defaultValue` | `string` | – | The first chosen model when uncontrolled. Defaults to the first featured model. |
| `onValueChange` | `(id: string, model: PickerModel) => void` | – | Called when someone picks a model. |
| `effort` | `"low" \| "medium" \| "high" \| "xhigh" \| "max"` | – | Effort for the chosen model (controlled). A level the model does not accept snaps to the nearest level it does. |
| `defaultEffort` | `Effort` | – | The first effort when uncontrolled. Defaults to the chosen model's own default. |
| `onEffortChange` | `(effort: Effort) => void` | – | Called when the effort changes, including when a new model snaps it to a level it accepts. |
| `open` | `boolean` | – | Whether the menu is open (controlled). |
| `defaultOpen` | `boolean` | `false` | Opens the menu on first render. |
| `onOpenChange` | `(open: boolean) => void` | – | Called when the menu opens or closes. |
| `showSummary` | `boolean` | `true` | Shows the review under the pill: description, context, input and output price, effort, and a short confirmation after each change. |
| `className` | `string` | – | Class on the root element. |

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Enter, Space, Arrow down | On the pill, opens the menu and focuses the current model. |
| Arrow up / Arrow down | Moves through the models and rows. The highlight follows. |
| Type a letter | Jumps to the next model whose name starts with it. |
| Enter, Space | Chooses the highlighted model or effort and closes the menu. |
| Arrow right / Arrow left | Opens and closes the Effort and More models submenus, or their pages on phones. |
| Escape | Closes the menu and returns focus to the pill. |

## Accessibility

- Built on the Radix dropdown menu: the featured models, the effort levels and the other models are radio groups, so a screen reader announces each as checked or not.
- The pill's name includes the current model and effort, for example "Model: Claude Opus 5.5, medium effort. Change model".
- Each change is announced through a polite status region, and the review under the pill is a labelled section.
- Brand marks are decorative next to the model name and hidden from assistive technology.
- Focus returns to the pill when the menu closes.

## Motion

- The menu opens from the pill edge with a slight scale and a quick fade.
- One highlight glides between rows on the snappy spring.
- On a change, the pill's mark and name crossfade and the pill width springs to the new name.
- The review's values crossfade in place; every slot keeps its height.
- Reduced motion swaps everything in place and keeps every state and announcement.

## Responsive & RTL

- The pill truncates long names inside narrow toolbars and keeps its chevron visible.
- Below 640px the Effort and More models submenus become pages inside the same menu with a Back row.
- Long lists scroll inside the menu, and the review's four values fold into a two-by-two grid under 400px.
- Layout mirrors with logical properties in RTL; model names and prices stay LTR-isolated.

## Notes for AI agents

- Use it wherever a person chooses which model answers: a composer toolbar, a settings row or an API playground. Keep the featured list short (three to five) and put the rest under More models.
- Pass blurb as a few words on what the model is for; put the longer sentence in description for the review.
- Only models with an effort field show the Effort row. Effort levels are per model, and a level the new model does not accept snaps to the nearest one it does.
- Show real prices only for models you have verified. The sample marks non-Anthropic prices as sample values.
